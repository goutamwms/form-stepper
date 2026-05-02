import { useState, useEffect } from "react";
import { StepPanel, FormField, FileUploadField } from "@/components/Forms/FormFields";
import type { StepState, StepConfig, UploadedFile } from "@/types";
import { uploadFile, deleteFile } from "@/services/uploads";

interface StepProps {
  step: StepState & { config?: StepConfig };
  onNext: (data: Record<string, any>) => void;
  onBack: () => void;
  isLast: boolean;
  uploadedFiles: UploadedFile[];
}

export function ImportSkillsStep({ step, onNext, onBack, uploadedFiles }: StepProps) {
  const [formData, setFormData] = useState({
    linkedin: step.data.linkedin || "",
    github: step.data.github || "",
    portfolio: step.data.portfolio || "",
  });

  const [linkedinFile, setLinkedinFile] = useState<UploadedFile | null>(
    uploadedFiles.find((f) => f.fieldName === "linkedin") || null,
  );
  const [resumeFile, setResumeFile] = useState<UploadedFile | null>(
    uploadedFiles.find((f) => f.fieldName === "resume") || null,
  );

  useEffect(() => {
    setFormData({
      linkedin: step.data.linkedin || "",
      github: step.data.github || "",
      portfolio: step.data.portfolio || "",
    });
    setLinkedinFile(uploadedFiles.find((f) => f.fieldName === "linkedin") || null);
    setResumeFile(uploadedFiles.find((f) => f.fieldName === "resume") || null);
  }, [step.data, uploadedFiles]);

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (file: File, fieldName: string) => {
    try {
      const result = await uploadFile(file, step.name, fieldName);
      const newFile: UploadedFile = {
        id: result.id,
        originalName: result.originalName,
        size: result.size,
        mimeType: result.mimeType,
        stepName: step.name,
        fieldName,
        storageType: "local",
        createdAt: new Date().toISOString(),
      };
      if (fieldName === "linkedin") setLinkedinFile(newFile);
      if (fieldName === "resume") setResumeFile(newFile);
    } catch {
      alert("Failed to upload file");
    }
  };

  const handleFileDelete = async (fileId: string, fieldName: string) => {
    try {
      await deleteFile(fileId);
      if (fieldName === "linkedin") setLinkedinFile(null);
      if (fieldName === "resume") setResumeFile(null);
    } catch {
      alert("Failed to delete file");
    }
  };

  const handleSubmit = () => {
    onNext({
      ...formData,
      linkedinFileId: linkedinFile?.id,
      resumeFileId: resumeFile?.id,
    });
  };

  return (
    <StepPanel step={step}>
      <div className="form-section">
        <h2 className="section-title">Required</h2>
        <FormField
          label="LinkedIn Profile URL"
          name="linkedin"
          type="url"
          value={formData.linkedin}
          onChange={(v) => updateField("linkedin", v)}
          placeholder="https://linkedin.com/in/..."
        />
        <FileUploadField
          label="Resume"
          file={resumeFile}
          onUpload={(f) => handleFileUpload(f, "resume")}
          onDelete={() => resumeFile && handleFileDelete(resumeFile.id, "resume")}
          acceptedTypes=".pdf,.doc,.docx"
        />
      </div>

      <div className="form-section">
        <h2 className="section-title">Optional</h2>
        <p className="section-help">Adding more profile details will help us match you with better projects.</p>
        <FormField
          label="GitHub Profile URL"
          name="github"
          type="url"
          value={formData.github}
          onChange={(v) => updateField("github", v)}
          placeholder="https://github.com/..."
        />
        <FormField
          label="Portfolio Website"
          name="portfolio"
          type="url"
          value={formData.portfolio}
          onChange={(v) => updateField("portfolio", v)}
          placeholder="https://..."
        />
        <FileUploadField
          label="LinkedIn Data Export"
          file={linkedinFile}
          onUpload={(f) => handleFileUpload(f, "linkedin")}
          onDelete={() => linkedinFile && handleFileDelete(linkedinFile.id, "linkedin")}
          acceptedTypes=".pdf,.json"
        />
      </div>

      <div className="panel-footer">
        <button type="button" className="btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="button" className="btn-primary" onClick={handleSubmit}>
          <span>Save & Continue</span>
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M5 12h14M13 6l6 6-6 6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </StepPanel>
  );
}
