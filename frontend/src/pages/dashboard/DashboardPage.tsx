import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProfile, downloadProfilePdf } from "@/services/forms";
import { logout } from "@/services/auth";
import { useAuthStore } from "@/stores/auth";
import { useFormStore } from "@/stores/form";
import "@/styles/dashboard.css";
import "@/styles/stepper.css";

export function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const resetForm = useFormStore((s) => s.reset);

  const { data, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      setUser(null);
      resetForm();
      queryClient.clear();
      navigate("/login");
    },
  });

  const handleDownloadPdf = async () => {
    try {
      await downloadProfilePdf();
    } catch {
      alert("Failed to download PDF");
    }
  };

  if (isLoading) {
    return <div className="dashboard-layout">Loading...</div>;
  }

  if (!data) return null;

  return (
    <main className="dashboard-layout">
      <div className="dashboard-shell">
        <header className="topbar">
          <a className="brand" href="/">
            FormStepper
          </a>
          <div className="topbar-actions">
            <span className="topbar-user">
              <span className="avatar">
                {user?.firstName?.charAt(0) || "U"}
              </span>
              <span>{user?.firstName} {user?.lastName}</span>
            </span>
            <button className="btn-link" onClick={() => logoutMutation.mutate()}>
              Logout
            </button>
          </div>
        </header>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Profile Overview</h2>
            <button className="btn-primary" onClick={handleDownloadPdf}>
              <svg viewBox="0 0 24 24" fill="none" width="14" height="14" stroke="currentColor">
                <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Download PDF
            </button>
          </div>

          <div className="info-grid">
            <div className="info-item">
              <div className="info-label">Name</div>
              <div className="info-value">{data.user.firstName} {data.user.lastName}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Email</div>
              <div className="info-value">{data.user.email}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Account Created</div>
              <div className="info-value">{new Date(data.user.createdAt).toLocaleDateString()}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Status</div>
              <div className="info-value">
                <span className={`badge badge-${data.user.status}`}>{data.user.status}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "16px" }}>
            Form Steps
          </h2>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Step</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {(data.steps || []).map((step) => (
                  <tr key={step.name}>
                    <td style={{ fontWeight: 600 }}>
                      {step.name?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                    </td>
                    <td>
                      <span className={`badge ${step.completed ? "badge-complete" : "badge-pending"}`}>
                        {step.completed ? "Completed" : "Pending"}
                      </span>
                    </td>
                    <td style={{ color: "var(--muted)", fontSize: "12px" }}>
                      {step.completed ? "Completed" : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {(data.files || []).length > 0 && (
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: "16px" }}>
              Uploaded Files
            </h2>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>File</th>
                    <th>Step</th>
                    <th>Size</th>
                    <th>Uploaded</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.files || []).map((file) => (
                    <tr key={file.id}>
                      <td style={{ fontWeight: 500 }}>{file.originalName}</td>
                      <td>{file.stepName?.replace(/_/g, " ")}</td>
                      <td style={{ color: "var(--muted)" }}>{((file.size || 0) / 1024).toFixed(1)} KB</td>
                      <td style={{ color: "var(--muted)", fontSize: "12px" }}>
                        {file.createdAt ? new Date(file.createdAt).toLocaleDateString() : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
