import type { MediaMetadataResult } from "@/lib/editor-types";

const loadImageMetadata = (file: File, objectUrl: string): Promise<MediaMetadataResult> =>
  new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = async () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;

        const context = canvas.getContext("2d");
        if (context) {
          context.drawImage(image, 0, 0, image.width, image.height);
        }

        const thumbBlob = await new Promise<Blob | null>((thumbResolve) =>
          canvas.toBlob((blob) => thumbResolve(blob), "image/jpeg", 0.82),
        );

        resolve({
          durationMs: null,
          height: image.height,
          thumbBlob,
          width: image.width,
        });
      } catch (error) {
        reject(error);
      }
    };

    image.onerror = () => reject(new Error("Impossibile leggere l'immagine"));
    image.src = objectUrl;
  });

const captureVideoFrame = async (video: HTMLVideoElement) => {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth || 720;
  canvas.height = video.videoHeight || 1280;

  const context = canvas.getContext("2d");
  if (context) {
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
  }

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.78);
  });
};

const loadVideoMetadata = (file: File, objectUrl: string): Promise<MediaMetadataResult> =>
  new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    const cleanup = () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };

    video.onerror = () => {
      cleanup();
      reject(new Error("Impossibile leggere il video"));
    };

    video.onloadedmetadata = async () => {
      try {
        const safeSeekTime = Number.isFinite(video.duration) ? Math.min(0.15, Math.max(video.duration / 10, 0.01)) : 0.01;
        video.currentTime = safeSeekTime;
      } catch {
        const thumbBlob = await captureVideoFrame(video);
        cleanup();
        resolve({
          durationMs: Math.round((video.duration || 0) * 1000),
          height: video.videoHeight || null,
          thumbBlob,
          width: video.videoWidth || null,
        });
      }
    };

    video.onseeked = async () => {
      const thumbBlob = await captureVideoFrame(video);
      const result: MediaMetadataResult = {
        durationMs: Math.round((video.duration || 0) * 1000),
        height: video.videoHeight || null,
        thumbBlob,
        width: video.videoWidth || null,
      };
      cleanup();
      resolve(result);
    };

    video.src = objectUrl;
  });

export const readMediaMetadata = async (file: File): Promise<MediaMetadataResult> => {
  const objectUrl = URL.createObjectURL(file);

  try {
    if (file.type.startsWith("image/")) {
      return await loadImageMetadata(file, objectUrl);
    }

    return await loadVideoMetadata(file, objectUrl);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

export const formatBytes = (value: number | null) => {
  if (!value) return "—";

  const units = ["B", "KB", "MB", "GB"];
  let size = value;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(size >= 100 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
};

export const formatDuration = (value: number | null) => {
  if (!value || value <= 0) return "—";

  const totalSeconds = Math.round(value / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};
