import { Request, Response } from "express";
import { pool } from "../../db/index.js";
import PDFDocument from "pdfkit";
import { Readable } from "stream";

export async function getProfile(req: Request, res: Response) {
  const userId = req.user!.userId;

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

  const steps = (stepRows as any[]).map((s) => ({
    name: s.step_name,
    number: s.step_number,
    data: typeof s.data === "string" ? JSON.parse(s.data) : s.data,
    completed: Boolean(s.completed),
  }));

  const files = (fileRows as any[]).map((f) => {
    console.log("File row:", f);
    return {
      id: String(f.id || ""),
      stepName: String(f.step_name || ""),
      fieldName: String(f.field_name || ""),
      originalName: String(f.original_name || "Unknown file"),
      size: Number(f.file_size) || 0,
      mimeType: String(f.mime_type || ""),
      createdAt: f.created_at ? new Date(f.created_at).toISOString() : new Date().toISOString(),
    };
  });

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
    steps,
    files,
  });
}

export async function downloadPdf(req: Request, res: Response) {
  const userId = req.user!.userId;

  const [userRows] = await pool.query(
    "SELECT email, first_name, last_name, role, created_at FROM users WHERE id = ?",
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
  const steps = (stepRows as any[]) as {
    step_name: string;
    step_number: number;
    data: string;
    completed: number;
  }[];

  const [fileRows] = await pool.query(
    "SELECT original_name, file_size, step_name, created_at FROM uploaded_files WHERE user_id = ? ORDER BY step_name",
    [userId],
  );
  const files = fileRows as any[];

  const doc = new PDFDocument({ margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="profile_${user.first_name}_${user.last_name}.pdf"`,
  );

  const stream = Readable.from(doc);
  stream.pipe(res);

  doc.fontSize(24).font("Helvetica-Bold").text("User Profile Report", { align: "center" });
  doc.moveDown(0.5);
  doc.fontSize(10).font("Helvetica").text(`Generated: ${new Date().toLocaleString()}`, { align: "center" });
  doc.moveDown(1);

  doc
    .fontSize(16)
    .font("Helvetica-Bold")
    .text("Personal Information")
    .moveDown(0.3);

  doc.fontSize(11).font("Helvetica");
  doc.text(`Name: ${user.first_name} ${user.last_name}`);
  doc.text(`Email: ${user.email}`);
  doc.text(`Role: ${user.role}`);
  doc.text(`Account Created: ${new Date(user.created_at).toLocaleDateString()}`);
  doc.moveDown(1);

  for (const step of steps) {
    const stepData = typeof step.data === "string" ? JSON.parse(step.data) : step.data;
    const status = step.completed ? "Completed" : "In Progress";

    doc
      .fontSize(14)
      .font("Helvetica-Bold")
      .text(`${step.step_number}. ${step.step_name.replace(/_/g, " ").toUpperCase()} [${status}]`)
      .moveDown(0.3);

    doc.fontSize(11).font("Helvetica");
    if (stepData && Object.keys(stepData).length > 0) {
      for (const [key, value] of Object.entries(stepData)) {
        const label = key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        if (typeof value === "string" || typeof value === "number") {
          doc.text(`${label}: ${value}`);
        } else if (Array.isArray(value)) {
          doc.text(`${label}: ${value.join(", ")}`);
        }
      }
    } else {
      doc.text("No data provided.");
    }
    doc.moveDown(0.5);
  }

  if (files.length > 0) {
    doc.addPage();
    doc
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("Uploaded Files")
      .moveDown(0.3);

    doc.fontSize(11).font("Helvetica");
    for (const file of files) {
      const sizeKB = (file.file_size / 1024).toFixed(1);
      doc.text(
        `${file.original_name} (${sizeKB} KB) - ${file.step_name} - ${new Date(file.created_at).toLocaleDateString()}`,
      );
    }
  }

  doc.end();
}
