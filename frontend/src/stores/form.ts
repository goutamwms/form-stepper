import { create } from "zustand";
import type { FormProgress, StepState } from "@/types";

interface FormState {
  progress: FormProgress | null;
  stepData: Record<string, Record<string, any>>;
  setProgress: (progress: FormProgress) => void;
  setStepData: (stepName: string, data: Record<string, any>) => void;
  updateStepState: (stepName: string, state: StepState["state"]) => void;
  reset: () => void;
}

export const useFormStore = create<FormState>((set) => ({
  progress: null,
  stepData: {},
  setProgress: (progress) => set({ progress }),
  setStepData: (stepName, data) =>
    set((state) => ({
      stepData: { ...state.stepData, [stepName]: { ...state.stepData[stepName], ...data } },
    })),
  updateStepState: (stepName, state) =>
    set((formState) => {
      if (!formState.progress) return formState;
      return {
        progress: {
          ...formState.progress,
          steps: formState.progress.steps.map((s) =>
            s.name === stepName ? { ...s, state } : s,
          ),
        },
      };
    }),
  reset: () => set({ progress: null, stepData: {} }),
}));
