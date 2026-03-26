"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { UploadedAsset } from "@/types/domain";

export function MediaUploader({
  value,
  onChange,
}: {
  value: UploadedAsset[];
  onChange: (assets: UploadedAsset[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) {
      return;
    }

    startTransition(async () => {
      setError(null);
      const nextAssets: UploadedAsset[] = [...value];

      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/uploads/complete", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();
        if (!response.ok) {
          setError(data.error ?? "Upload impossible.");
          return;
        }

        nextAssets.push(data.asset);
      }

      onChange(nextAssets);
    });
  };

  return (
    <div className="space-y-4">
      <Card className="border-dashed">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-foreground">Photos et videos</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Ajoutez jusqu&apos;a 10 fichiers. Images max 10 Mo, videos max 50 Mo.
            </p>
          </div>
          <div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*,video/mp4,video/webm,video/quicktime"
              multiple
              className="hidden"
              onChange={(event) => handleFiles(event.target.files)}
            />
            <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={isPending}>
              {isPending ? "Import..." : "Ajouter des medias"}
            </Button>
          </div>
        </div>
      </Card>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {value.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {value.map((asset, index) => (
            <Card key={`${asset.storageKey}-${index}`} className="p-4">
              {asset.type === "IMAGE" ? (
                <div className="relative mb-3 aspect-video overflow-hidden rounded-2xl bg-muted">
                  <Image src={asset.thumbnailUrl ?? asset.url} alt={asset.fileName} fill className="object-cover" />
                </div>
              ) : (
                <div className="mb-3 flex aspect-video items-center justify-center rounded-2xl bg-accent text-sm font-semibold text-white">
                  VIDEO
                </div>
              )}
              <p className="truncate text-sm font-medium text-foreground">{asset.fileName}</p>
              <p className="mt-1 text-xs text-muted-foreground">{Math.round(asset.size / 1024)} Ko</p>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
