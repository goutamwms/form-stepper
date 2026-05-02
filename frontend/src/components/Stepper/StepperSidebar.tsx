import { Link } from "react-router-dom";
import type { StepState, StepConfig } from "@/types";
import "@/styles/stepper.css";

interface StepperSidebarProps {
  steps: (StepState & { config?: StepConfig })[];
  currentStep: number;
}

export function StepperSidebar({ steps, currentStep }: StepperSidebarProps) {
  return (
    <aside className="sidebar">
      <Link className="back-link" to="/dashboard">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        <span>Go to Dashboard</span>
      </Link>

      <ol className="stepper" aria-label="Profile setup progress">
        {steps.map((step) => (
          <li
            key={step.name}
            className="step"
            data-state={step.state}
            aria-current={step.state === "current" ? "step" : undefined}
          >
            <div className="step-marker" aria-hidden="true">
              {step.state === "complete" ? "\u2713" : step.number}
            </div>
            <div className="step-copy">
              <p className="step-title">
                {step.config?.title || step.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </p>
              {step.config?.subtitle && <p className="step-subtitle">{step.config.subtitle}</p>}
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}
