
export enum DownloadStatus {
  IDLE = 'IDLE',
  EXTRACTING = 'EXTRACTING',
  PROCESSING = 'PROCESSING',
  DOWNLOADING = 'DOWNLOADING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface VideoMetadata {
  title: string;
  platform: 'YouTube' | 'Instagram' | 'TikTok' | 'Facebook' | 'Twitter' | 'Unknown';
  thumbnail: string;
  duration?: string;
  author?: string;
}

export interface DownloadItem {
  id: string;
  url: string;
  metadata: VideoMetadata;
  status: DownloadStatus;
  progress: number;
  timestamp: number;
  downloadUrl?: string;
}
