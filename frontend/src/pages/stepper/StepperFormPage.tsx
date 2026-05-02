import { useState, useEffect, useOptimistic, useTransition } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getFormProgress, checkFormAccess, saveStep } from "@/services/forms";
import { getUserFiles } from "@/services/uploads";
import { getStepConfig } from "@/services/settings";
import { StepperSidebar } from "@/components/Stepper/StepperSidebar";
import { CreateProfileStep } from "@/components/Forms/CreateProfileStep";
import { ImportSkillsStep } from "@/components/Forms/ImportSkillsStep";
import { VerifyIdentityStep } from "@/components/Forms/VerifyIdentityStep";
import { VerifySkillsStep } from "@/components/Forms/VerifySkillsStep";
import { useFormStore } from "@/stores/form";
import type { StepState, StepConfig, UploadedFile } from "@/types";

const STEP_COMPONENTS: Record<string, React.ComponentType<any>> = {
  create_profile: CreateProfileStep,
  import_skills: ImportSkillsStep,
  verify_identity: VerifyIdentityStep,
  verify_skills: VerifySkillsStep,
};

export function StepperFormPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setProgress, stepData, setStepData } = useFormStore();
  const [activeStep, setActiveStep] = useState(0);
  const [_isPending, startTransition] = useTransition();

  const { data: accessData, isLoading: accessLoading } = useQuery({
    queryKey: ["formAccess"],
    queryFn: checkFormAccess,
  });

  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ["formProgress"],
    queryFn: getFormProgress,
    enabled: accessData?.canAccess !== false,
  });

  const { data: stepConfigData } = useQuery({
    queryKey: ["stepConfig"],
    queryFn: getStepConfig,
  });

  const { data: filesData } = useQuery({
    queryKey: ["userFiles"],
    queryFn: getUserFiles,
  });

  const uploadedFiles: UploadedFile[] = filesData?.files || [];

  useEffect(() => {
    if (progress) {
      setProgress(progress);
      const currentIdx = progress.steps.findIndex((s) => s.state === "current");
      setActiveStep(currentIdx >= 0 ? currentIdx : 0);
    }
  }, [progress, setProgress]);

  useEffect(() => {
    if (accessData?.allCompleted) {
      navigate("/dashboard");
    }
  }, [accessData, navigate]);

  const [optimisticSteps, setOptimisticSteps] = useOptimistic(
    progress?.steps || [],
    (
      currentSteps,
      action: { completedStepName: string; nextIndex: number },
    ) =>
      currentSteps.map((step, index) => {
        if (step.name === action.completedStepName) {
          return { ...step, state: "complete" as const };
        }
        if (index === action.nextIndex) {
          return { ...step, state: "current" as const };
        }
        return step;
      }),
  );

  const saveStepMutation = useMutation({
    mutationFn: saveStep,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["formProgress"] });
    },
  });

  const handleNext = (formData: Record<string, any>) => {
    const currentStep = progress?.steps[activeStep];
    if (!currentStep) return;

    setStepData(currentStep.name, formData);

    const nextIdx = activeStep + 1;

    startTransition(() => {
      setOptimisticSteps({ completedStepName: currentStep.name, nextIndex: nextIdx });
      if (nextIdx < (progress?.steps.length || 0)) {
        setActiveStep(nextIdx);
      }
    });

    saveStepMutation.mutate({
      stepName: currentStep.name,
      stepNumber: currentStep.number,
      data: formData,
      completed: true,
    });
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  if (accessLoading || progressLoading) {
    return <div className="page"><div className="shell">Loading...</div></div>;
  }

  if (!progress) return null;

  const displaySteps = optimisticSteps.length > 0 ? optimisticSteps : progress.steps;
  const currentStep = displaySteps[activeStep];
  const stepConfig = stepConfigData?.steps || [];
  const stepConfigMap = stepConfig.find((s) => s.name === currentStep.name);

  const enhancedSteps = displaySteps.map((s) => ({
    ...s,
    config: stepConfig.find((sc) => sc.name === s.name),
  }));

  const StepComponent = STEP_COMPONENTS[currentStep.name];

  if (!StepComponent) {
    return <div>Unknown step</div>;
  }

  return (
    <>
      <header className="topbar">
        <a className="brand" href="/">
          FormStepper
        </a>
        <div className="topbar-actions">
          <span className="topbar-user">
            <span className="avatar">U</span>
            <span>User</span>
          </span>
        </div>
      </header>

      <div className="content">
        <StepperSidebar steps={enhancedSteps} currentStep={progress.currentStep} />

        <div>
          <StepComponent
            step={{ ...currentStep, config: stepConfigMap }}
            onNext={handleNext}
            onBack={handleBack}
            isLast={activeStep === displaySteps.length - 1}
            uploadedFiles={uploadedFiles.filter((f) => f.stepName === currentStep.name)}
          />
        </div>
      </div>
    </>
  );
}
