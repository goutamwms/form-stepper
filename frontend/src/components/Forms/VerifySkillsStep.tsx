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

export function VerifySkillsStep({ step, onNext, onBack, uploadedFiles }: StepProps) {
  const [formData, setFormData] = useState({
    primarySkill: step.data.primarySkill || "",
    experienceYears: step.data.experienceYears || "",
    certifications: step.data.certifications || "",
    bio: step.data.bio || "",
  });

  const [certificate, setCertificate] = useState<UploadedFile | null>(
    uploadedFiles.find((f) => f.fieldName === "certificate") || null,
  );

  useEffect(() => {
    setFormData({
      primarySkill: step.data.primarySkill || "",
      experienceYears: step.data.experienceYears || "",
      certifications: step.data.certifications || "",
      bio: step.data.bio || "",
    });
    setCertificate(uploadedFiles.find((f) => f.fieldName === "certificate") || null);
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
      setCertificate(newFile);
    } catch {
      alert("Failed to upload file");
    }
  };

  const handleFileDelete = async (fileId: string) => {
    try {
      await deleteFile(fileId);
      setCertificate(null);
    } catch {
      alert("Failed to delete file");
    }
  };

  const handleSubmit = () => {
    onNext({
      ...formData,
      certificateId: certificate?.id,
    });
  };

  return (
    <StepPanel step={step}>
      <div className="form-section">
        <h2 className="section-title">Skills & Experience</h2>
        <FormField
          label="Primary Skill / Expertise"
          name="primarySkill"
          type="select"
          value={formData.primarySkill}
          onChange={(v) => updateField("primarySkill", v)}
          options={[
            { value: "software_engineering", label: "Software Engineering" },
            { value: "data_science", label: "Data Science" },
            { value: "machine_learning", label: "Machine Learning" },
            { value: "devops", label: "DevOps" },
            { value: "design", label: "Design" },
            { value: "other", label: "Other" },
          ]}
          required
        />
        <FormField
          label="Years of Experience"
          name="experienceYears"
          type="select"
          value={formData.experienceYears}
          onChange={(v) => updateField("experienceYears", v)}
          options={[
            { value: "0-2", label: "0-2 years" },
            { value: "3-5", label: "3-5 years" },
            { value: "5-10", label: "5-10 years" },
            { value: "10+", label: "10+ years" },
          ]}
          required
        />
        <FormField
          label="Certifications"
          name="certifications"
          value={formData.certifications}
          onChange={(v) => updateField("certifications", v)}
          placeholder="e.g., AWS Certified, PMP, etc."
        />
        <FormField
          label="Professional Bio"
          name="bio"
          type="textarea"
          value={formData.bio}
          onChange={(v) => updateField("bio", v)}
          placeholder="Tell us about your professional background..."
        />
      </div>

      <div className="form-section">
        <h2 className="section-title">Supporting Documents</h2>
        <FileUploadField
          label="Certificates / Credentials"
          file={certificate}
          onUpload={(f) => handleFileUpload(f, "certificate")}
          onDelete={() => certificate && handleFileDelete(certificate.id)}
          acceptedTypes=".pdf,.jpg,.jpeg,.png"
        />
      </div>

      <div className="panel-footer">
        <button type="button" className="btn-secondary" onClick={onBack}>
          Back
        </button>
        <button type="button" className="btn-primary" onClick={handleSubmit}>
          <span>Complete Profile</span>
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M5 12.5l4.2 4.2L19 7.5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </StepPanel>
  );
}
