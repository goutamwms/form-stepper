import { useState } from "react";
import type { StepState, StepConfig, UploadedFile } from "@/types";
import "@/styles/stepper.css";

interface StepPanelProps {
  step: StepState & { config?: StepConfig };
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function StepPanel({ step, children, footer }: StepPanelProps) {
  return (
    <section className="panel">
      <header className="panel-header">
        <h1 className="panel-title">
          {step.config?.title || step.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
        </h1>
        <p className="panel-desc">
          {step.config?.subtitle || `Complete this step to continue`}
        </p>
      </header>

      <form onSubmit={(e) => e.preventDefault()}>{children}</form>

      {footer && <footer className="panel-footer">{footer}</footer>}
    </section>
  );
}

interface FormFieldProps {
  label: string;
  name: string;
  type?: "text" | "email" | "tel" | "url" | "textarea" | "select";
  value: string;
  onChange: (value: string) => void;
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
}

export function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  options,
  required,
  placeholder,
}: FormFieldProps) {
  if (type === "textarea") {
    return (
      <div className="form-field">
        <label htmlFor={name}>{label}</label>
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
        />
      </div>
    );
  }

  if (type === "select") {
    return (
      <div className="form-field">
        <label htmlFor={name}>{label}</label>
        <select
          id={name}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        >
          <option value="">Select...</option>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}

interface FileUploadFieldProps {
  label: string;
  file: UploadedFile | null;
  onUpload: (file: File) => void;
  onDelete: () => void;
  acceptedTypes?: string;
}

export function FileUploadField({ label, file, onUpload, onDelete, acceptedTypes }: FileUploadFieldProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      onUpload(selectedFile);
    }
  };

  return (
    <div className="form-field">
      <label>{label}</label>
      {file ? (
        <div className="file-upload-area has-file">
          <div className="file-info">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path
                d="M8 3.5h6l4 4V20a1 1 0 0 1-1 1H8a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M14 3.5V8h4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <div className="file-name">{file.originalName}</div>
              <div className="file-size">{(file.size / 1024).toFixed(1)} KB</div>
            </div>
          </div>
          <button type="button" className="file-delete" onClick={onDelete} aria-label="Delete file">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M4 7h16M9.5 11v6M14.5 11v6M8 7l1-2h6l1 2M7 7l.7 11.2A2 2 0 0 0 9.7 20h4.6a2 2 0 0 0 2-1.8L17 7"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      ) : (
        <div className="file-upload-area" onClick={() => document.getElementById(`file-${label}`)?.click()}>
          <div className="file-info">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 5v14M5 12h14" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="file-name">Click to upload</span>
          </div>
        </div>
      )}
      <input
        id={`file-${label}`}
        type="file"
        className="file-input-hidden"
        accept={acceptedTypes}
        onChange={handleFileChange}
      />
    </div>
  );
}
