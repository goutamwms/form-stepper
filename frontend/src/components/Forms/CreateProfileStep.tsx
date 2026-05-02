import { useState, useEffect } from "react";
import { StepPanel, FormField } from "@/components/Forms/FormFields";
import type { StepState, StepConfig, UploadedFile } from "@/types";
import { uploadFile, deleteFile } from "@/services/uploads";

interface StepProps {
  step: StepState & { config?: StepConfig };
  onNext: (data: Record<string, any>) => void;
  onBack: () => void;
  isLast: boolean;
  uploadedFiles: UploadedFile[];
}

export function CreateProfileStep({ step, onNext, onBack, uploadedFiles }: StepProps) {
  const [formData, setFormData] = useState({
    firstName: step.data.firstName || "",
    lastName: step.data.lastName || "",
    phone: step.data.phone || "",
    address: step.data.address || "",
    city: step.data.city || "",
    country: step.data.country || "",
  });

  useEffect(() => {
    setFormData({
      firstName: step.data.firstName || "",
      lastName: step.data.lastName || "",
      phone: step.data.phone || "",
      address: step.data.address || "",
      city: step.data.city || "",
      country: step.data.country || "",
    });
  }, [step.data]);

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    onNext(formData);
  };

  return (
    <StepPanel step={step}>
      <div className="form-section">
        <h2 className="section-title">Personal Information</h2>
        <div className="form-row">
          <FormField
            label="First Name"
            name="firstName"
            value={formData.firstName}
            onChange={(v) => updateField("firstName", v)}
            required
          />
          <FormField
            label="Last Name"
            name="lastName"
            value={formData.lastName}
            onChange={(v) => updateField("lastName", v)}
            required
          />
        </div>
        <FormField
          label="Phone Number"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={(v) => updateField("phone", v)}
        />
        <FormField
          label="Address"
          name="address"
          type="textarea"
          value={formData.address}
          onChange={(v) => updateField("address", v)}
        />
        <div className="form-row">
          <FormField
            label="City"
            name="city"
            value={formData.city}
            onChange={(v) => updateField("city", v)}
          />
          <FormField
            label="Country"
            name="country"
            value={formData.country}
            onChange={(v) => updateField("country", v)}
          />
        </div>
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
