import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "4000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  db: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306", 10),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "form_stepper_db",
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || "change-me-access",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "change-me-refresh",
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || "15m",
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || "7d",
  },
  encryption: {
    key: process.env.ENCRYPTION_KEY || "32-char-encryption-key-needed!",
  },
  cookies: {
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    domain: process.env.COOKIE_DOMAIN || undefined,
  },
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  },
  storage: {
    type: (process.env.STORAGE_TYPE || "local") as "local" | "s3",
    s3: {
      bucket: process.env.S3_BUCKET || "",
      region: process.env.S3_REGION || "us-east-1",
      accessKeyId: process.env.S3_ACCESS_KEY || "",
      secretAccessKey: process.env.S3_SECRET_KEY || "",
    },
    local: {
      uploadDir: process.env.UPLOAD_DIR || "./uploads",
    },
  },
  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: 100,
  },
};
