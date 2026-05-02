import api from "./api";
import type { LoginCredentials, RegisterCredentials, AuthResponse, User } from "@/types";

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login", credentials);
  return data;
}

export async function register(credentials: RegisterCredentials): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/register", credentials);
  return data;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}

export async function getMe(): Promise<{ user: User }> {
  const { data } = await api.get<{ user: User }>("/auth/me");
  return data;
}

export async function refresh(): Promise<{ user: User }> {
  const { data } = await api.post<{ user: User }>("/auth/refresh");
  return data;
}
