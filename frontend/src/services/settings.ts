import api from "./api";
import type { StorageConfig, StepConfigData } from "@/types";

export async function getStorageConfig(): Promise<StorageConfig> {
  const { data } = await api.get("/settings/storage-config");
  return data;
}

export async function updateStorageConfig(config: StorageConfig): Promise<void> {
  await api.put("/settings/storage", config);
}

export async function getStepConfig(): Promise<StepConfigData> {
  const { data } = await api.get("/settings/step-config");
  return data;
}

export async function updateStepConfig(config: StepConfigData): Promise<void> {
  await api.put("/settings/steps", config);
}
