import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { UploadCloud, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// --- Funzione per generare thumbnail dal primo frame del video ---
const generateThumbnail = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.crossOrigin = "anonymous";
    video.currentTime = 0;
    video.muted = true;

    video.addEventListener("loadeddata", () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth / 4; // riduzione per performance
      canvas.height = video.videoHeight / 4;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject("Impossibile ottenere contesto canvas");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const thumbnailUrl = canvas.toDataURL("image/jpeg");
      URL.revokeObjectURL(url);
      resolve(thumbnailUrl);
    });

    video.addEventListener("error", (e) => reject(e));
  });
};

interface LocalAsset {
  id: string;
  file: File;
  filename: string;
  thumbUrl: string | null;
}

export const StudioWorkspaceLocal = () => {
  const [assets, setAssets] = useState<LocalAsset[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [activePreviewUrl, setActivePreviewUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // --- Aggiorna blob URL quando selezioni un asset ---
  useEffect(() => {
    if (!selectedAssetId) {
      setActivePreviewUrl(null);
      return;
    }

    const asset = assets.find((a) => a.id === selectedAssetId);
    if (!asset) {
      setActivePreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(asset.file);
    setActivePreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedAssetId, assets]);

  // --- Play/Pausa ---
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => setIsPlaying(false));
      setIsPlaying(true);
    }
  };

  // --- Importa file locali ---
  const handleUploadFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const newAssets: LocalAsset[] = await Promise.all(
      files.map(async (file) => {
        let thumbUrl: string | null = null;
        try {
          thumbUrl = await generateThumbnail(file);
        } catch {
          thumbUrl = null;
        }
        return {
          id: crypto.randomUUID(),
          file,
          filename: file.name,
          thumbUrl,
        };
      })
    );
    setAssets((prev) => [...prev, ...newAssets]);
    if (newAssets[0]) setSelectedAssetId(newAssets[0].id);
    event.target.value = "";
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <Card className="surface-panel border-border/60">
          <CardHeader>
            <CardTitle>Importa clip locali</CardTitle>
            <p className="text-sm text-muted-foreground">
              Carica video dal PC o telefono per test locale.
            </p>
          </CardHeader>
          <CardContent>
            <label>
              <input
                accept="video/*,image/*"
                className="hidden"
                multiple
                type="file"
                onChange={handleUploadFiles}
              />
              <span className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-soft hover:bg-primary/80">
                <UploadCloud className="h-4 w-4" />
                Importa media
              </span>
            </label>
          </CardContent>
        </Card>

        {/* --- Preview Video --- */}
        {activePreviewUrl && (
          <Card className="surface-panel border-border/60">
            <CardHeader>
              <CardTitle>Anteprima</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <video
                ref={videoRef}
                src={activePreviewUrl}
                className="w-full max-w-md rounded-xl"
                playsInline
                preload="metadata"
              />
              <Button onClick={togglePlay}>{isPlaying ? "Pausa" : "Play"}</Button>
            </CardContent>
          </Card>
        )}

        {/* --- Asset Library --- */}
        <Card className="surface-panel border-border/60">
          <CardHeader>
            <CardTitle>Libreria Asset</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {assets.map((asset) => (
              <div
                key={asset.id}
                onClick={() => setSelectedAssetId(asset.id)}
                role="button"
                tabIndex={0}
                className={`group cursor-pointer overflow-hidden rounded-lg border border-border/60 p-2 text-center transition hover:ring-2 hover:ring-primary ${
                  selectedAssetId === asset.id ? "ring-2 ring-primary" : ""
                }`}
              >
                {asset.thumbUrl ? (
                  <img src={asset.thumbUrl} alt={asset.filename} className="mx-auto h-16 w-16 object-cover rounded" />
                ) : (
                  <Video className="mx-auto h-8 w-8 text-muted-foreground" />
                )}
                <p className="mt-2 text-xs">{asset.filename}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </main>
  );
};