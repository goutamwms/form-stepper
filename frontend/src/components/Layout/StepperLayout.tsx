import { Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/auth";
import "@/styles/stepper.css";

export function StepperLayout() {
  return (
    <main className="page">
      <div className="shell">
        <Outlet />
      </div>
    </main>
  );
}
