import api from "./api";
import type { AdminUser, Pagination, UserProfile } from "@/types";

export async function getUsers(
  page = 1,
  limit = 20,
  status?: string,
  search?: string,
): Promise<{ users: AdminUser[]; pagination: Pagination }> {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (status) params.set("status", status);
  if (search) params.set("search", search);

  const { data } = await api.get(`/admin/users?${params.toString()}`);
  return data;
}

export async function getUserDetail(userId: string): Promise<UserProfile> {
  const { data } = await api.get(`/admin/users/${userId}`);
  return data;
}

export async function toggleUserStatus(
  userId: string,
  status: "active" | "inactive",
): Promise<{ message: string }> {
  const { data } = await api.patch(`/admin/users/${userId}/status`, { status });
  return data;
}

export async function deleteUser(userId: string): Promise<{ message: string }> {
  const { data } = await api.delete(`/admin/users/${userId}`);
  return data;
}
