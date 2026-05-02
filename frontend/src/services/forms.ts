import api from "./api";
import type { FormProgress, UserProfile } from "@/types";

export async function getFormProgress(): Promise<FormProgress> {
  const { data } = await api.get<FormProgress>("/forms/progress");
  return data;
}

export async function checkFormAccess(): Promise<{ canAccess: boolean; allCompleted: boolean }> {
  const { data } = await api.get("/forms/access");
  return data;
}

export async function saveStep(stepData: {
  stepName: string;
  stepNumber: number;
  data: Record<string, any>;
  completed: boolean;
}): Promise<{ message: string; stepName: string }> {
  const { data } = await api.post("/forms/step", stepData);
  return data;
}

export async function getStepData(stepName: string): Promise<{ data: Record<string, any>; completed: boolean }> {
  const { data } = await api.get(`/forms/step/${stepName}`);
  return data;
}

export async function getProfile(): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>("/users/profile");
  return data;
}

export async function downloadProfilePdf(): Promise<void> {
  const response = await api.get("/users/profile/download", {
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "profile.pdf");
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
