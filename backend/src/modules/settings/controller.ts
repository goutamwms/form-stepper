import { Request, Response } from "express";
import { z } from "zod";
import { pool } from "../../db/index.js";

const storageConfigSchema = z.object({
  type: z.enum(["local", "s3"]),
  s3_bucket: z.string().optional(),
  s3_region: z.string().optional(),
  s3_access_key: z.string().optional(),
  s3_secret_key: z.string().optional(),
});

const stepConfigSchema = z.object({
  steps: z.array(
    z.object({
      name: z.string(),
      title: z.string(),
      number: z.number(),
      subtitle: z.string().optional(),
    }),
  ),
});

export async function getSettings(_req: Request, res: Response) {
  const [rows] = await pool.query("SELECT setting_key, setting_value, description FROM app_settings");
  const settings = rows as any[];

  const result: Record<string, any> = {};
  for (const setting of settings) {
    result[setting.setting_key] =
      typeof setting.setting_value === "string"
        ? JSON.parse(setting.setting_value)
        : setting.setting_value;
  }

  res.json({ settings: result });
}

export async function updateStorageConfig(req: Request, res: Response) {
  const validated = storageConfigSchema.parse(req.body);

  const configValue = {
    type: validated.type,
    s3_bucket: validated.s3_bucket || "",
    s3_region: validated.s3_region || "",
  };

  await pool.query(
    "UPDATE app_settings SET setting_value = ? WHERE setting_key = 'storage_config'",
    [JSON.stringify(configValue)],
  );

  res.json({ message: "Storage configuration updated", config: configValue });
}

export async function updateStepConfig(req: Request, res: Response) {
  const validated = stepConfigSchema.parse(req.body);
  await pool.query(
    "UPDATE app_settings SET setting_value = ? WHERE setting_key = 'step_config'",
    [JSON.stringify(validated)],
  );
  res.json({ message: "Step configuration updated", config: validated });
}

export async function getStorageConfig(_req: Request, res: Response) {
  const [rows] = await pool.query(
    "SELECT setting_value FROM app_settings WHERE setting_key = 'storage_config'",
  );
  const settings = rows as any[];
  if (settings.length === 0) {
    res.json({ type: "local" });
    return;
  }
  const config =
    typeof settings[0].setting_value === "string"
      ? JSON.parse(settings[0].setting_value)
      : settings[0].setting_value;
  res.json(config);
}

export async function getStepConfig(_req: Request, res: Response) {
  const [rows] = await pool.query(
    "SELECT setting_value FROM app_settings WHERE setting_key = 'step_config'",
  );
  const settings = rows as any[];
  if (settings.length === 0) {
    const defaultConfig = {
      steps: [
        { name: "create_profile", title: "Create Profile", number: 1, subtitle: "Basic information" },
        { name: "import_skills", title: "Import Skills", number: 2, subtitle: "Matches you with projects" },
        { name: "verify_identity", title: "Verify Identity", number: 3, subtitle: "Identity verification" },
        { name: "verify_skills", title: "Verify Skills", number: 4, subtitle: "Skills assessment" },
      ],
    };
    res.json(defaultConfig);
    return;
  }
  const config =
    typeof settings[0].setting_value === "string"
      ? JSON.parse(settings[0].setting_value)
      : settings[0].setting_value;
  res.json(config);
}
