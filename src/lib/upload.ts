import { ApiError, api } from "@/lib/api";
import { File } from "expo-file-system";
import { fetch as expoFetch } from "expo/fetch";

export type UploadPurpose =
  | "avatar"
  | "technician_document"
  | "booking_photo"
  | "job_photo";

interface SignResponse {
  uploadUrl: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  publicId: string;
  allowedFormats: string;
}

export interface UploadedImage {
  url: string;
  publicId: string;
}

const TIMEOUT_MS = 60_000;

export async function uploadImage(
  purpose: UploadPurpose,
  localUri: string,
  mimeType?: string,
  fileName?: string,
): Promise<UploadedImage> {
  // 1. Request upload signature from ServeNest
  const sig = await api.post<SignResponse>("/uploads/sign", {
    purpose,
  });

  // 2. Create a File object from the local URI
  const file = new File(localUri);

  const form = new FormData();

  form.append("file", file);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  form.append("public_id", sig.publicId);
  form.append("allowed_formats", sig.allowedFormats);

  // 3. Upload directly to Cloudinary
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res: Response;

  try {
    res = await expoFetch(sig.uploadUrl, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
  } catch (error) {
    console.error("[Cloudinary Upload]", error);

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError(408, "Upload timed out. Please try again.");
    }

    throw new ApiError(
      0,
      error instanceof Error
        ? `Upload failed: ${error.message}`
        : "Cloudinary connection failed.",
    );
  } finally {
    clearTimeout(timer);
  }

  // 4. Process Cloudinary response
  const json = (await res.json().catch(() => null)) as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  } | null;

  if (!res.ok || !json?.secure_url || !json.public_id) {
    console.error("[Cloudinary Response]", json);

    throw new ApiError(
      res.status || 0,
      json?.error?.message ?? "Upload failed. Please try again.",
    );
  }

  return {
    url: json.secure_url,
    publicId: json.public_id,
  };
}
