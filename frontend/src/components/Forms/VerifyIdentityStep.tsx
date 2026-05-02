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

export function VerifyIdentityStep({ step, onNext, onBack, uploadedFiles }: StepProps) {
  const [formData, setFormData] = useState({
    idType: step.data.idType || "",
    idNumber: step.data.idNumber || "",
    dateOfBirth: step.data.dateOfBirth || "",
  });

  const [idDocument, setIdDocument] = useState<UploadedFile | null>(
    uploadedFiles.find((f) => f.fieldName === "id_document") || null,
  );
  const [photoId, setPhotoId] = useState<UploadedFile | null>(
    uploadedFiles.find((f) => f.fieldName === "photo_id") || null,
  );

  useEffect(() => {
    setFormData({
      idType: step.data.idType || "",
      idNumber: step.data.idNumber || "",
      dateOfBirth: step.data.dateOfBirth || "",
    });
    setIdDocument(uploadedFiles.find((f) => f.fieldName === "id_document") || null);
    setPhotoId(uploadedFiles.find((f) => f.fieldName === "photo_id") || null);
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
      if (fieldName === "id_document") setIdDocument(newFile);
      if (fieldName === "photo_id") setPhotoId(newFile);
    } catch {
      alert("Failed to upload file");
    }
  };

  const handleFileDelete = async (fileId: string, fieldName: string) => {
    try {
      await deleteFile(fileId);
      if (fieldName === "id_document") setIdDocument(null);
      if (fieldName === "photo_id") setPhotoId(null);
    } catch {
      alert("Failed to delete file");
    }
  };

  const handleSubmit = () => {
    onNext({
      ...formData,
      idDocumentId: idDocument?.id,
      photoIdId: photoId?.id,
    });
  };

  return (
    <StepPanel step={step}>
      <div className="form-section">
        <h2 className="section-title">Identity Details</h2>
        <FormField
          label="ID Type"
          name="idType"
          type="select"
          value={formData.idType}
          onChange={(v) => updateField("idType", v)}
          options={[
            { value: "passport", label: "Passport" },
            { value: "drivers_license", label: "Driver's License" },
            { value: "national_id", label: "National ID" },
          ]}
          required
        />
        <FormField
          label="ID Number"
          name="idNumber"
          value={formData.idNumber}
          onChange={(v) => updateField("idNumber", v)}
          required
        />
        <FormField
          label="Date of Birth"
          name="dateOfBirth"
          type="text"
          value={formData.dateOfBirth}
          onChange={(v) => updateField("dateOfBirth", v)}
          placeholder="YYYY-MM-DD"
          required
        />
      </div>

      <div className="form-section">
        <h2 className="section-title">Upload Documents</h2>
        <FileUploadField
          label="ID Document (Front)"
          file={idDocument}
          onUpload={(f) => handleFileUpload(f, "id_document")}
          onDelete={() => idDocument && handleFileDelete(idDocument.id, "id_document")}
          acceptedTypes=".jpg,.jpeg,.png,.pdf"
        />
        <FileUploadField
          label="Photo with ID"
          file={photoId}
          onUpload={(f) => handleFileUpload(f, "photo_id")}
          onDelete={() => photoId && handleFileDelete(photoId.id, "photo_id")}
          acceptedTypes=".jpg,.jpeg,.png"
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
