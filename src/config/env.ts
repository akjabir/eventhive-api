import dotenv from "dotenv";
import path from "path";
import type { SignOptions } from "jsonwebtoken";

dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const requireEnv = (key: string): string => {
  const value = process.env[key]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const parseExpiresIn = (
  value?: string,
  fallback: SignOptions["expiresIn"] = "7d",
): SignOptions["expiresIn"] => {
  const raw = value?.trim();
  if (!raw) {
    return fallback;
  }
  if (/^\d+$/.test(raw)) {
    return Number(raw);
  }
  return raw as SignOptions["expiresIn"];
};

const rawPort = process.env.PORT?.trim();
const port = rawPort ? Number(rawPort) : 3000;

if (Number.isNaN(port) || port <= 0) {
  throw new Error("Invalid PORT environment variable");
}

const config = {
  node_env: process.env.NODE_ENV?.trim() || "development",
  port,
  connection_string: requireEnv("DATABASE_URL"),
  jwt_secret: requireEnv("JWT_SECRET"),
  jwt_expires_in: parseExpiresIn(process.env.JWT_EXPIRES_IN, "7d"),
};

export default config;