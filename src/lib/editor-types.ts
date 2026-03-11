export interface UploadManifest {
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export interface UploadSessionResult {
  assetId: string;
  bucketName: string;
  filename: string;
  path: string;
  sessionId: string;
  token: string;
}

export interface MediaMetadataResult {
  durationMs: number | null;
  height: number | null;
  thumbBlob: Blob | null;
  width: number | null;
}
