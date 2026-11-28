import { errorMessage } from "@/lib/api";
import { uploadImage } from "@/lib/upload";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useRef, useState } from "react";

export const MAX_PHOTOS = 5;

export interface DraftPhoto {
  id: string;
  localUri: string;
  mimeType?: string;
  fileName?: string;
  status: "uploading" | "done" | "error";
  url?: string;
  publicId?: string;
}

const newId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// Picks photos, uploads each one straight away, and keeps track of which ones finished
export function usePhotoUploads() {
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [error, setError] = useState("");

  const photosRef = useRef(photos);
  photosRef.current = photos;

  const patch = useCallback((id: string, changes: Partial<DraftPhoto>) => {
    setPhotos((list) =>
      list.map((p) => (p.id === id ? { ...p, ...changes } : p)),
    );
  }, []);

  const upload = useCallback(
    async (photo: DraftPhoto) => {
      try {
        const result = await uploadImage(
          "booking_photo",
          photo.localUri,
          photo.mimeType,
          photo.fileName,
        );
        patch(photo.id, {
          status: "done",
          url: result.url,
          publicId: result.publicId,
        });
      } catch {
        patch(photo.id, { status: "error" });
      }
    },
    [patch],
  );

  const add = useCallback(
    async (source: "library" | "camera") => {
      setError("");

      const room = MAX_PHOTOS - photosRef.current.length;
      if (room <= 0) {
        setError(`You can add up to ${MAX_PHOTOS} photos.`);
        return;
      }

      try {
        if (source === "camera") {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) {
            setError(
              "Allow camera access in your phone settings to take a photo.",
            );
            return;
          }
        }

        const result =
          source === "camera"
            ? await ImagePicker.launchCameraAsync({
                mediaTypes: ["images"],
                quality: 0.7,
              })
            : await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsMultipleSelection: true,
                selectionLimit: room,
                quality: 0.7,
              });

        if (result.canceled) return;

        const entries: DraftPhoto[] = result.assets
          .slice(0, room)
          .map((asset) => ({
            id: newId(),
            localUri: asset.uri,
            mimeType: asset.mimeType ?? undefined,
            fileName: asset.fileName ?? undefined,
            status: "uploading",
          }));

        setPhotos((list) => [...list, ...entries]);
        entries.forEach((entry) => void upload(entry));
      } catch (err) {
        setError(errorMessage(err));
      }
    },
    [upload],
  );

  const retry = useCallback(
    (id: string) => {
      const photo = photosRef.current.find((p) => p.id === id);
      if (!photo) return;
      patch(id, { status: "uploading" });
      void upload({ ...photo, status: "uploading" });
    },
    [patch, upload],
  );

  const remove = useCallback((id: string) => {
    setPhotos((list) => list.filter((p) => p.id !== id));
  }, []);

  return {
    photos,
    add,
    retry,
    remove,
    error,
    uploading: photos.some((p) => p.status === "uploading"),
    failed: photos.some((p) => p.status === "error"),
    ready: photos
      .filter(
        (p): p is DraftPhoto & { url: string; publicId: string } =>
          p.status === "done" && !!p.url && !!p.publicId,
      )
      .map((p) => ({ url: p.url, publicId: p.publicId })),
  };
}

export type PhotoUploads = ReturnType<typeof usePhotoUploads>;
