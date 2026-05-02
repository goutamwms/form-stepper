import api from "./api";
import type { UploadedFile } from "@/types";

export async function uploadFile(
  file: File,
  stepName: string,
  fieldName: string,
): Promise<{ id: string; originalName: string; size: number; mimeType: string }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("stepName", stepName);
  formData.append("fieldName", fieldName);

  const { data } = await api.post("/uploads", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function deleteFile(fileId: string): Promise<void> {
  await api.delete(`/uploads/${fileId}`);
}

export async function getUserFiles(): Promise<{ files: UploadedFile[] }> {
  const { data } = await api.get("/uploads");
  return data;
}
