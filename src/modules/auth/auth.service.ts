import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db";
import config from "../../config/env";
import type { ILoginPayload,IUser } from "./auth.interface";

const SALT_ROUNDS = 8;
const MIN_PASSWORD_LENGTH = 8;
const ALLOWED_ROLES = ["attendee", "organizer"] as const;

const parsePositiveIntId = (rawId: string | undefined, label = "event ID"): number => {
    if (!rawId || !/^\d+$/.test(rawId.trim())) {
        throw new Error(`Invalid ${label}`);
    }
    const parsed = Number(rawId.trim());
    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        throw new Error(`Invalid ${label}`);
    }
    return parsed;
};

const createUserIntoDB = async (payload: Partial<IUser> | undefined) => {
    if (!payload || typeof payload !== "object") {
        throw new Error("Request body is required");
    }

    if (typeof payload.name !== "string" || !payload.name.trim()) {
        throw new Error("Name is required");
    }

    if (typeof payload.email !== "string" || !payload.email.trim()) {
        throw new Error("Email is required");
    }

    if (typeof payload.password !== "string" || payload.password.length < MIN_PASSWORD_LENGTH) {
        throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long`);
    }

    const name = payload.name.trim();
    const email = payload.email.trim().toLowerCase();
    const hashPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

    const role = payload.role ?? "attendee";
    if (!ALLOWED_ROLES.includes(role as (typeof ALLOWED_ROLES)[number])) {
        throw new Error("Role must be either attendee or organizer");
    }

    try {
        const result = await pool.query(
            `
            INSERT INTO users (name, email, password, role)
            VALUES ($1, $2, $3, $4)
            RETURNING id, name, email, role, created_at, updated_at
            `,
            [name, email, hashPassword, role],
        );

        return result.rows[0];
    } catch (error: unknown) {
        const pgError = error as { code?: string };
        if (pgError?.code === "23505") {
            throw new Error("Email already exists");
        }
        throw error;
    }
};

const loginUserIntoDB = async (payload: ILoginPayload | undefined) => {
    if (!payload || typeof payload !== "object") {
        throw new Error("Request body is required");
    }

    if (typeof payload.email !== "string" || !payload.email.trim()) {
        throw new Error("Email is required");
    }

    if (typeof payload.password !== "string" || !payload.password) {
        throw new Error("Password is required");
    }

    const email = payload.email.trim().toLowerCase();
    const password = payload.password;

    const result = await pool.query(
        `
        SELECT id, name, email, password, role
        FROM users
        WHERE email = $1
        `,
        [email],
    );

    if (result.rowCount === 0) {
        throw new Error("Invalid email or password");
    }

    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    if (!config.jwt_secret) {
        throw new Error("JWT secret is not configured");
    }

    const jwtPayload = {
        id: user.id,
        role: user.role,
    };

    const signOptions: SignOptions = {
        expiresIn: config.jwt_expires_in ?? "7d",
    };

    const token = jwt.sign(jwtPayload, config.jwt_secret as string, signOptions);

    const { password: _password, ...safeUser } = user;

    return {
        token,
        user: safeUser,
    };
};

export const authService = {
    createUserIntoDB,
    loginUserIntoDB,
};