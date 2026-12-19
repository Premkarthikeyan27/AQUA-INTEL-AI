"""
Oil Spill U-Net — exact architecture matching best_oil_spill_unet.pth.

Architecture (reconstructed from state-dict key shapes):
  Input:      (B, 2, H, W)   — VV + VH SAR bands
  Encoder:    32 -> 64 -> 128 -> 256   (each stage: DoubleConv + MaxPool)
  Bottleneck: 512
  Decoder:    ConvTranspose2d up-sample + skip concat + DoubleConv
              512 -> 256 -> 128 -> 64 -> 32
  Output:     Conv2d(32, 1, kernel_size=1)  — logits, no sigmoid
"""

import os
import torch
import torch.nn as nn


# ---------------------------------------------------------------------------
# Building blocks
# ---------------------------------------------------------------------------

class DoubleConv(nn.Module):
    """Two consecutive Conv2d -> BatchNorm2d -> ReLU blocks.

    Matches the state-dict pattern:
        block.0  Conv2d
        block.1  BatchNorm2d
        block.2  ReLU          (no parameters -> not in state-dict)
        block.3  Conv2d
        block.4  BatchNorm2d
        block.5  ReLU
    """

    def __init__(self, in_channels: int, out_channels: int):
        super().__init__()
        self.block = nn.Sequential(
            nn.Conv2d(in_channels, out_channels, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_channels),
            nn.ReLU(inplace=True),
            nn.Conv2d(out_channels, out_channels, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_channels),
            nn.ReLU(inplace=True),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.block(x)


# ---------------------------------------------------------------------------
# Full U-Net
# ---------------------------------------------------------------------------

class OilSpillUNet(nn.Module):
    """4-level U-Net for binary oil-spill segmentation on 2-band SAR imagery.

    State-dict key naming (must match checkpoint exactly):
        enc1, enc2, enc3, enc4   — encoder DoubleConv blocks
        bottleneck               — bottleneck DoubleConv
        up4, up3, up2, up1       — ConvTranspose2d upsamplers
        dec4, dec3, dec2, dec1   — decoder DoubleConv blocks
        output                   — final 1x1 Conv2d
    """

    def __init__(
        self,
        in_channels: int = 2,
        out_channels: int = 1,
        base_channels: int = 32,
    ):
        super().__init__()
        b = base_channels  # 32

        # --- Encoder ---
        self.enc1 = DoubleConv(in_channels, b)         # 2  -> 32
        self.enc2 = DoubleConv(b, b * 2)               # 32 -> 64
        self.enc3 = DoubleConv(b * 2, b * 4)           # 64 -> 128
        self.enc4 = DoubleConv(b * 4, b * 8)           # 128 -> 256

        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)

        # --- Bottleneck ---
        self.bottleneck = DoubleConv(b * 8, b * 16)    # 256 -> 512

        # --- Decoder (ConvTranspose2d + skip concat + DoubleConv) ---
        self.up4 = nn.ConvTranspose2d(b * 16, b * 8, kernel_size=2, stride=2)   # 512 -> 256
        self.dec4 = DoubleConv(b * 16, b * 8)                                    # 512 -> 256

        self.up3 = nn.ConvTranspose2d(b * 8, b * 4, kernel_size=2, stride=2)    # 256 -> 128
        self.dec3 = DoubleConv(b * 8, b * 4)                                     # 256 -> 128

        self.up2 = nn.ConvTranspose2d(b * 4, b * 2, kernel_size=2, stride=2)    # 128 -> 64
        self.dec2 = DoubleConv(b * 4, b * 2)                                     # 128 -> 64

        self.up1 = nn.ConvTranspose2d(b * 2, b, kernel_size=2, stride=2)        # 64 -> 32
        self.dec1 = DoubleConv(b * 2, b)                                         # 64 -> 32

        # --- Output ---
        self.output = nn.Conv2d(b, out_channels, kernel_size=1)                  # 32 -> 1

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Encoder path (save skip features)
        s1 = self.enc1(x)               # (B, 32,  H,    W)
        s2 = self.enc2(self.pool(s1))   # (B, 64,  H/2,  W/2)
        s3 = self.enc3(self.pool(s2))   # (B, 128, H/4,  W/4)
        s4 = self.enc4(self.pool(s3))   # (B, 256, H/8,  W/8)

        # Bottleneck
        b_out = self.bottleneck(self.pool(s4))  # (B, 512, H/16, W/16)

        # Decoder path (up-sample + concat skip + DoubleConv)
        d4 = self.dec4(torch.cat([self.up4(b_out), s4], dim=1))  # (B, 256, H/8,  W/8)
        d3 = self.dec3(torch.cat([self.up3(d4),   s3], dim=1))   # (B, 128, H/4,  W/4)
        d2 = self.dec2(torch.cat([self.up2(d3),   s2], dim=1))   # (B, 64,  H/2,  W/2)
        d1 = self.dec1(torch.cat([self.up1(d2),   s1], dim=1))   # (B, 32,  H,    W)

        return self.output(d1)  # (B, 1, H, W) — raw logits


# ---------------------------------------------------------------------------
# Model registry / loader
# ---------------------------------------------------------------------------

_CHECKPOINT_PATH = os.path.normpath(
    os.path.join(
        os.path.dirname(__file__),
        "..", "..", "..", "models", "best_oil_spill_unet.pth"
    )
)

_model_instance = None
_device = None


def load_model(checkpoint_path=None):
    """Load the trained U-Net from checkpoint.

    Args:
        checkpoint_path: Override the default checkpoint path.

    Returns:
        (model, device) — model is in eval mode, weights loaded with strict=True.

    Raises:
        FileNotFoundError: if the checkpoint file does not exist.
        RuntimeError: if state-dict keys do not match (strict=True enforced).
    """
    global _model_instance, _device

    if _model_instance is not None:
        return _model_instance, _device

    path = checkpoint_path or _CHECKPOINT_PATH
    if not os.path.isfile(path):
        raise FileNotFoundError(
            f"Checkpoint not found at: {path}\n"
            "Expected: models/best_oil_spill_unet.pth relative to project root."
        )

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    checkpoint = torch.load(path, map_location=device, weights_only=True)

    if "model_state_dict" not in checkpoint:
        raise KeyError(
            f"Checkpoint missing 'model_state_dict'. "
            f"Found keys: {list(checkpoint.keys())}"
        )

    state_dict = checkpoint["model_state_dict"]

    model = OilSpillUNet(in_channels=2, out_channels=1, base_channels=32)
    # strict=True: raises RuntimeError on any missing or unexpected key
    model.load_state_dict(state_dict, strict=True)
    model.to(device)
    model.eval()

    _model_instance = model
    _device = device

    print(
        f"[model] Loaded checkpoint '{path}' on {device} | "
        f"epoch={checkpoint.get('epoch')}  "
        f"val_dice={checkpoint.get('validation_dice', 0):.4f}  "
        f"val_iou={checkpoint.get('validation_iou', 0):.4f}"
    )
    return model, device


def get_model():
    """Return the cached (model, device) pair, loading on first call."""
    return load_model()
