import { api } from "./client";

export async function uploadToCloudinary(file, options = {}) {
  const { folderOverride } = options;

  const sigRes = await api.get("/cloudinary/sign-upload");
  const { timestamp, signature, api_key, cloud_name, folder } = sigRes.data;

  const uploadForm = new FormData();
  uploadForm.append("file", file);
  uploadForm.append("timestamp", timestamp);
  uploadForm.append("api_key", api_key);
  uploadForm.append("signature", signature);
  if (folderOverride || folder) {
    uploadForm.append("folder", folderOverride || folder);
  }

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`,
    {
      method: "POST",
      body: uploadForm,
    }
  );

  const data = await uploadRes.json();

  if (data.error) {
    throw new Error(data.error.message || "Cloudinary upload failed");
  }

  return data; // contains secure_url, public_id, etc.
}
