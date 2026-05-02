export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "user" | "admin";
  status: "active" | "inactive";
  createdAt: string;
}

export interface StepConfig {
  name: string;
  title: string;
  number: number;
  subtitle?: string;
}

export interface StepState {
  name: string;
  number: number;
  state: "complete" | "current" | "upcoming";
  data: Record<string, any>;
}

export interface FormProgress {
  currentStep: number;
  allCompleted: boolean;
  completedAt: string | null;
  steps: StepState[];
}

export interface UploadedFile {
  id: string;
  originalName: string;
  size: number;
  mimeType: string;
  stepName: string;
  fieldName: string;
  storageType: "local" | "s3";
  createdAt: string;
}

export interface UserProfile {
  user: User;
  steps: {
    name: string;
    number: number;
    data: Record<string, any>;
    completed: boolean;
  }[];
  files: UploadedFile[];
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: "active" | "inactive";
  createdAt: string;
  formCompleted: boolean;
  completedAt: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  user: User;
}

export interface StorageConfig {
  type: "local" | "s3";
  s3_bucket?: string;
  s3_region?: string;
}

export interface StepConfigData {
  steps: StepConfig[];
}
