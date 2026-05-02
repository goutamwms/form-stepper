import { Request, Response } from "express";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { pool } from "../../db/index.js";

const stepDataSchema = z.object({
  stepName: z.string(),
  stepNumber: z.number(),
  data: z.record(z.any()),
  completed: z.boolean().default(false),
});

const STEP_NAMES = ["create_profile", "import_skills", "verify_identity", "verify_skills"];
const TOTAL_STEPS = STEP_NAMES.length;

export async function getProgress(req: Request, res: Response) {
  const userId = req.user!.userId;

  const [progressRows] = await pool.query(
    "SELECT current_step, all_completed, completed_at FROM form_progress WHERE user_id = ?",
    [userId],
  );
  const progress = (progressRows as any[])[0];

  const [stepRows] = await pool.query(
    "SELECT step_name, step_number, data, completed, updated_at FROM form_steps WHERE user_id = ? ORDER BY step_number",
    [userId],
  );

  const steps = (stepRows as any[]).map((s) => ({
    name: s.step_name,
    number: s.step_number,
    data: typeof s.data === "string" ? JSON.parse(s.data) : s.data,
    completed: Boolean(s.completed),
    updatedAt: s.updated_at,
  }));

  const stepStates = STEP_NAMES.map((name, index) => {
    const step = steps.find((s) => s.name === name);
    if (step?.completed) return { name, number: index + 1, state: "complete" as const, data: step.data };
    if (name === STEP_NAMES[progress?.current_step - 1 || 0]) return { name, number: index + 1, state: "current" as const, data: step?.data || {} };
    if (progress?.all_completed) return { name, number: index + 1, state: "complete" as const, data: step?.data || {} };
    return { name, number: index + 1, state: "upcoming" as const, data: {} };
  });

  res.json({
    currentStep: progress?.current_step || 1,
    allCompleted: progress?.all_completed || false,
    completedAt: progress?.completed_at || null,
    steps: stepStates,
  });
}

export async function saveStep(req: Request, res: Response) {
  const userId = req.user!.userId;
  const validated = stepDataSchema.parse(req.body);

  const stepId = uuidv4();

  await pool.query(
    `INSERT INTO form_steps (id, user_id, step_name, step_number, data, completed)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE data = VALUES(data), completed = VALUES(completed), updated_at = CURRENT_TIMESTAMP`,
    [stepId, userId, validated.stepName, validated.stepNumber, JSON.stringify(validated.data), validated.completed],
  );

  if (validated.completed) {
    let [progressRows] = await pool.query(
      "SELECT current_step, all_completed FROM form_progress WHERE user_id = ?",
      [userId],
    );
    let progress = (progressRows as any[])[0];

    if (!progress) {
      await pool.query(
        "INSERT INTO form_progress (user_id, current_step) VALUES (?, ?)",
        [userId, validated.stepNumber + 1 > TOTAL_STEPS ? TOTAL_STEPS : validated.stepNumber + 1],
      );
    } else {
      const nextStep = validated.stepNumber + 1;
      if (nextStep > TOTAL_STEPS) {
        await pool.query(
          "UPDATE form_progress SET current_step = ?, all_completed = TRUE, completed_at = CURRENT_TIMESTAMP WHERE user_id = ?",
          [TOTAL_STEPS, userId],
        );
      } else {
        await pool.query(
          "UPDATE form_progress SET current_step = ? WHERE user_id = ?",
          [nextStep, userId],
        );
      }
    }
  }

  res.json({ message: "Step saved successfully", stepName: validated.stepName });
}

export async function getStepData(req: Request, res: Response) {
  const userId = req.user!.userId;
  const { stepName } = req.params;

  const [rows] = await pool.query(
    "SELECT data, completed FROM form_steps WHERE user_id = ? AND step_name = ?",
    [userId, stepName],
  );
  const steps = rows as any[];

  if (steps.length === 0) {
    res.json({ data: {}, completed: false });
    return;
  }

  res.json({
    data: typeof steps[0].data === "string" ? JSON.parse(steps[0].data) : steps[0].data,
    completed: Boolean(steps[0].completed),
  });
}

export async function checkAccess(req: Request, res: Response) {
  const userId = req.user!.userId;

  const [rows] = await pool.query(
    "SELECT all_completed FROM form_progress WHERE user_id = ?",
    [userId],
  );
  const progress = (rows as any[])[0];

  if (progress?.all_completed) {
    res.json({ canAccess: false, allCompleted: true });
    return;
  }

  res.json({ canAccess: true, allCompleted: false });
}
