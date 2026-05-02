import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUsers, toggleUserStatus, deleteUser } from "@/services/admin";
import { logout } from "@/services/auth";
import { useAuthStore } from "@/stores/auth";
import type { AdminUser } from "@/types";
import "@/styles/dashboard.css";
import "@/styles/stepper.css";

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["adminUsers", page, search, statusFilter],
    queryFn: () => getUsers(page, 20, statusFilter || undefined, search || undefined),
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      setUser(null);
      queryClient.clear();
      navigate("/login");
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: "active" | "inactive" }) =>
      toggleUserStatus(userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
  });

  const handleToggleStatus = (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    toggleStatusMutation.mutate({ userId, status: newStatus });
  };

  const handleDelete = (userId: string) => {
    if (confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      deleteMutation.mutate(userId);
    }
  };

  if (isLoading) {
    return <div className="dashboard-layout">Loading...</div>;
  }

  if (!data) return null;

  const totalUsers = data.pagination.total;
  const activeUsers = data.users.filter((u) => u.status === "active").length;
  const completedForms = data.users.filter((u) => u.formCompleted).length;

  return (
    <main className="dashboard-layout">
      <div className="dashboard-shell">
        <header className="topbar">
          <a className="brand" href="/">
            FormStepper
          </a>
          <div className="topbar-actions">
            <span className="topbar-user">
              <span className="avatar">A</span>
              <span>Admin</span>
            </span>
            <button className="btn-link" onClick={() => logoutMutation.mutate()}>
              Logout
            </button>
          </div>
        </header>

        <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "24px" }}>
          Admin Dashboard
        </h1>

        <div className="status-form">
          <div className="status-card">
            <div className="number">{totalUsers}</div>
            <div className="label">Total Users</div>
          </div>
          <div className="status-card">
            <div className="number">{activeUsers}</div>
            <div className="label">Active Users</div>
          </div>
          <div className="status-card">
            <div className="number">{totalUsers - activeUsers}</div>
            <div className="label">Inactive Users</div>
          </div>
          <div className="status-card">
            <div className="number">{completedForms}</div>
            <div className="label">Forms Completed</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">User Management</h2>
          </div>

          <div className="search-bar">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Form</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((u: AdminUser) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 500 }}>
                      {u.firstName} {u.lastName}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge badge-${u.status}`}>{u.status}</span>
                    </td>
                    <td>
                      <span className={`badge ${u.formCompleted ? "badge-complete" : "badge-pending"}`}>
                        {u.formCompleted ? "Complete" : "Pending"}
                      </span>
                    </td>
                    <td style={{ color: "var(--muted)", fontSize: "12px" }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          className="action-btn"
                          onClick={() => handleToggleStatus(u.id, u.status)}
                        >
                          {u.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          className="action-btn action-btn-danger"
                          onClick={() => handleDelete(u.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="pagination">
              <div className="pagination-info">
                Showing {(page - 1) * 20 + 1}-
                {Math.min(page * 20, data.pagination.total)} of {data.pagination.total} users
              </div>
              <div className="pagination-buttons">
                <button
                  className="pagination-btn"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </button>
                <button
                  className="pagination-btn"
                  onClick={() => setPage((p) => Math.min(data.pagination.totalPages, p + 1))}
                  disabled={page === data.pagination.totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
