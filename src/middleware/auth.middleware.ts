import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import sendResponse from "../utils/sendResponse"; // adjust path if needed

export interface IAuthUser {
    id: number;
    role: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: IAuthUser;
        }
    }
}

const extractToken = (authHeader: string | undefined): string | null => {
    if (!authHeader || typeof authHeader !== "string") {
        return null;
    }

    const trimmed = authHeader.trim();
    if (!trimmed) {
        return null;
    }

    if (trimmed.toLowerCase().startsWith("bearer ")) {
        const token = trimmed.slice(7).trim();
        return token || null;
    }

    return trimmed;
};

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = extractToken(req.headers.authorization);

        if (!token) {
            return sendResponse(res, {
                statusCode: 401,
                success: false,
                message: "Unauthorized: missing or invalid token",
                error: "Unauthorized: missing or invalid token",
            });
        }

        if (!config.jwt_secret) {
            return sendResponse(res, {
                statusCode: 500,
                success: false,
                message: "JWT secret is not configured",
                error: null,
            });
        }

        const decoded = jwt.verify(token, config.jwt_secret as string) as JwtPayload & {
            id?: number | string;
            role?: string;
        };

        const userId = Number(decoded.id);
        if (!decoded || Number.isNaN(userId) || userId <= 0 || typeof decoded.role !== "string") {
            return sendResponse(res, {
                statusCode: 401,
                success: false,
                message: "Unauthorized: invalid token payload",
                error: "Unauthorized: invalid token payload",
            });
        }

        req.user = {
            id: userId,
            role: decoded.role,
        };

        return next();
    } catch {
        return sendResponse(res, {
            statusCode: 401,
            success: false,
            message: "Unauthorized: invalid or expired token",
            error: "Unauthorized: invalid or expired token",
        });
    }
};

export const authorizeRoles = (...allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return sendResponse(res, {
                statusCode: 401,
                success: false,
                message: "Unauthorized: missing or invalid token",
                error: "Unauthorized: missing or invalid token",
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return sendResponse(res, {
                statusCode: 403,
                success: false,
                message: "Forbidden: organizer role required",
                error: "Forbidden: organizer role required",
            });
        }

        return next();
    };
};