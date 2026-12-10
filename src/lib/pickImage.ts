import * as ImagePicker from "expo-image-picker";

export interface PickedImage {
  uri: string;
  mimeType?: string;
  fileName?: string;
}

// One photo, from the camera or the gallery. Returns null if the person backs out.
export async function pickImage(
  source: "library" | "camera",
): Promise<PickedImage | null> {
  if (source === "camera") {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted)
      throw new Error(
        "Allow camera access in your phone settings to take a photo.",
      );
  }

  const result =
    source === "camera"
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          quality: 0.7,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 0.7,
        });

  const asset = result.canceled ? null : result.assets[0];
  if (!asset) return null;

  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? undefined,
    fileName: asset.fileName ?? undefined,
  };
}
