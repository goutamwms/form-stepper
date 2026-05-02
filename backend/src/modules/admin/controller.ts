import { Request, Response } from "express";
import { pool } from "../../db/index.js";

export async function getUsers(req: Request, res: Response) {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = (page - 1) * limit;
  const status = req.query.status as string;
  const search = req.query.search as string;

  let whereClause = "WHERE role = 'user'";
  const params: any[] = [];

  if (status && ["active", "inactive"].includes(status)) {
    whereClause += " AND status = ?";
    params.push(status);
  }

  if (search) {
    whereClause += " AND (email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const [countRows] = await pool.query(
    `SELECT COUNT(*) as total FROM users ${whereClause}`,
    params,
  );
  const total = (countRows as any[])[0].total;

  const [rows] = await pool.query(
    `SELECT id, email, first_name, last_name, role, status, created_at 
     FROM users ${whereClause} 
     ORDER BY created_at DESC 
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  const [stepRows] = await pool.query(
    `SELECT user_id, all_completed, completed_at FROM form_progress WHERE user_id IN (SELECT id FROM users ${whereClause})`,
    params,
  );
  const stepMap = new Map();
  for (const step of stepRows as any[]) {
    stepMap.set(step.user_id, {
      allCompleted: Boolean(step.all_completed),
      completedAt: step.completed_at,
    });
  }

  const users = (rows as any[]).map((user) => ({
    id: user.id,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    role: user.role,
    status: user.status,
    createdAt: user.created_at,
    formCompleted: stepMap.get(user.id)?.allCompleted || false,
    completedAt: stepMap.get(user.id)?.completedAt || null,
  }));

  res.json({
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function toggleUserStatus(req: Request, res: Response) {
  const { userId } = req.params;
  const { status } = req.body;

  if (!["active", "inactive"].includes(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }

  const [rows] = await pool.query("SELECT id FROM users WHERE id = ?", [userId]);
  if ((rows as any[]).length === 0) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  await pool.query("UPDATE users SET status = ? WHERE id = ?", [status, userId]);
  res.json({ message: `User ${status === "active" ? "activated" : "deactivated"}` });
}

export async function deleteUser(req: Request, res: Response) {
  const { userId } = req.params;

  const [rows] = await pool.query("SELECT id, role FROM users WHERE id = ?", [userId]);
  const users = rows as any[];

  if (users.length === 0) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (users[0].role === "admin") {
    res.status(400).json({ error: "Cannot delete admin users" });
    return;
  }

  await pool.query("DELETE FROM users WHERE id = ?", [userId]);
  res.json({ message: "User deleted successfully" });
}

export async function getUserDetail(req: Request, res: Response) {
  const { userId } = req.params;

  const [userRows] = await pool.query(
    "SELECT id, email, first_name, last_name, role, status, created_at FROM users WHERE id = ?",
    [userId],
  );
  const users = userRows as any[];

  if (users.length === 0) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const user = users[0];

  const [stepRows] = await pool.query(
    "SELECT step_name, step_number, data, completed FROM form_steps WHERE user_id = ? ORDER BY step_number",
    [userId],
  );

  const [fileRows] = await pool.query(
    "SELECT id, step_name, field_name, original_name, file_size, mime_type, created_at FROM uploaded_files WHERE user_id = ? ORDER BY created_at DESC",
    [userId],
  );

  res.json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      status: user.status,
      createdAt: user.created_at,
    },
    steps: (stepRows as any[]).map((s) => ({
      name: s.step_name,
      number: s.step_number,
      data: typeof s.data === "string" ? JSON.parse(s.data) : s.data,
      completed: Boolean(s.completed),
    })),
    files: fileRows,
  });
}
