/**
 * Navigation and Routing types for AQUA INTEL AI
 */

export type AppRoute =
  | { path: '/' }
  | { path: '/workspace' }
  | { path: '/new-analysis' }
  | { path: `/results/${string}`; analysisId: string };

export interface AnalysisRecord {
  id: string;
  filename: string;
  timestamp: string;
  spill_pixel_ratio: number;
  inference_time_sec: number;
  original_shape: [number, number];
  input_shape: [number, number];
  dtype: string;
  bands: number;
  crs?: string;
  mask_path: string;
  overlay_path: string;
  validation_png: string;
  polarization?: {
    band_1_detected?: string | null;
    band_2_detected?: string | null;
    channel_0_source?: string;
    channel_1_source?: string;
    reordered?: boolean;
    status?: string;
    reason?: string;
  };
  status: string;
}

export interface ModelInfo {
  model_name: string;
  checkpoint: string;
  checkpoint_path: string;
  checkpoint_found: boolean;
  architecture: string;
  input_bands: string[];
  input_resolution: [number, number];
  normalization: string;
  sigmoid_threshold: number;
  metadata: {
    epoch?: number;
    val_dice?: number;
    val_iou?: number;
    val_loss?: number;
    error?: string;
  };
  device: string;
}
