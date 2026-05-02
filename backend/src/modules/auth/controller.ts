import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { z } from "zod";
import { pool } from "../../db/index.js";
import { generateAccessToken, generateRefreshToken } from "../../utils/jwt.js";
import { hashToken, generateSecureToken } from "../../utils/encryption.js";
import { config } from "../../config/index.js";
import { v4 as uuidv4 } from "uuid";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const cookieOptions = {
  httpOnly: true,
  secure: config.cookies.secure,
  sameSite: config.cookies.sameSite as "lax" | "strict" | "none",
  domain: config.cookies.domain,
  path: "/",
};

async function storeRefreshToken(userId: string, token: string, expiresAt: Date) {
  const tokenHash = hashToken(token);
  await pool.query(
    "INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
    [userId, tokenHash, expiresAt],
  );
}

export async function register(req: Request, res: Response) {
  try {
    const validated = registerSchema.parse(req.body);

    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [
      validated.email,
    ]);
    if ((existing as any[]).length > 0) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    const hashedPassword = await bcrypt.hash(validated.password, 12);
    const userId = uuidv4();

    await pool.query(
      "INSERT INTO users (id, email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?, ?)",
      [userId, validated.email, hashedPassword, validated.firstName, validated.lastName],
    );

    const accessToken = generateAccessToken({
      userId,
      email: validated.email,
      role: "user",
    });
    const refreshToken = generateSecureToken();
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 7);

    await storeRefreshToken(userId, refreshToken, refreshExpiry);

    const refreshJwt = generateRefreshToken({
      userId,
      email: validated.email,
      role: "user",
    });

    res.cookie("access_token", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie("refresh_token", refreshJwt, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.cookie("refresh_token_db", refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      user: {
        id: userId,
        email: validated.email,
        firstName: validated.firstName,
        lastName: validated.lastName,
        role: "user",
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors.map((e) => e.message).join(", ") });
      return;
    }
    throw error;
  }
}

export async function login(req: Request, res: Response) {
  try {
    const validated = loginSchema.parse(req.body);

    const [rows] = await pool.query(
      "SELECT id, email, password_hash, first_name, last_name, role, status FROM users WHERE email = ?",
      [validated.email],
    );
    const users = rows as any[];

    if (users.length === 0) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const user = users[0];

    if (user.status === "inactive") {
      res.status(403).json({ error: "Account is deactivated" });
      return;
    }

    const validPassword = await bcrypt.compare(validated.password, user.password_hash);
    if (!validPassword) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    const refreshToken = generateSecureToken();
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 7);

    await storeRefreshToken(user.id, refreshToken, refreshExpiry);

    const refreshJwt = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.cookie("access_token", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie("refresh_token", refreshJwt, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.cookie("refresh_token_db", refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors.map((e) => e.message).join(", ") });
      return;
    }
    throw error;
  }
}

export async function refresh(req: Request, res: Response) {
  const refreshToken = req.cookies.refresh_token;
  const dbToken = req.cookies.refresh_token_db;

  if (!refreshToken || !dbToken) {
    res.status(401).json({ error: "Refresh token required" });
    return;
  }

  try {
    const payload = generateRefreshToken
      ? (() => {
          try {
            const jwt = require("jsonwebtoken");
            return jwt.verify(refreshToken, config.jwt.refreshSecret);
          } catch {
            return null;
          }
        })()
      : null;

    if (!payload) {
      res.clearCookie("access_token");
      res.clearCookie("refresh_token");
      res.clearCookie("refresh_token_db");
      res.status(401).json({ error: "Invalid refresh token" });
      return;
    }

    const tokenHash = hashToken(dbToken);
    const [rows] = await pool.query(
      "SELECT id, user_id, expires_at, revoked_at FROM refresh_tokens WHERE token_hash = ? AND revoked_at IS NULL",
      [tokenHash],
    );
    const tokens = rows as any[];

    if (tokens.length === 0 || new Date(tokens[0].expires_at) < new Date()) {
      res.clearCookie("access_token");
      res.clearCookie("refresh_token");
      res.clearCookie("refresh_token_db");
      res.status(401).json({ error: "Refresh token expired or revoked" });
      return;
    }

    await pool.query("DELETE FROM refresh_tokens WHERE id = ?", [tokens[0].id]);

    const [userRows] = await pool.query(
      "SELECT id, email, role FROM users WHERE id = ?",
      [payload.userId],
    );
    const users = userRows as any[];
    if (users.length === 0) {
      res.status(401).json({ error: "User not found" });
      return;
    }

    const user = users[0];
    const newAccessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    const newRefreshToken = generateSecureToken();
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 7);

    await storeRefreshToken(user.id, newRefreshToken, refreshExpiry);

    const newRefreshJwt = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.cookie("access_token", newAccessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie("refresh_token", newRefreshJwt, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.cookie("refresh_token_db", newRefreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch {
    res.clearCookie("access_token");
    res.clearCookie("refresh_token");
    res.clearCookie("refresh_token_db");
    res.status(401).json({ error: "Invalid refresh token" });
  }
}

export async function logout(req: Request, res: Response) {
  const dbToken = req.cookies.refresh_token_db;
  if (dbToken) {
    const tokenHash = hashToken(dbToken);
    await pool.query("DELETE FROM refresh_tokens WHERE token_hash = ?", [tokenHash]);
  }

  res.clearCookie("access_token");
  res.clearCookie("refresh_token");
  res.clearCookie("refresh_token_db");
  res.json({ message: "Logged out successfully" });
}

export async function getMe(req: Request, res: Response) {
  const [rows] = await pool.query(
    "SELECT id, email, first_name, last_name, role, status, created_at FROM users WHERE id = ?",
    [req.user!.userId],
  );
  const users = rows as any[];
  if (users.length === 0) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const user = users[0];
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
  });
}
