import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";

export const getStatusCode = (error: unknown): number => {
    const message = error instanceof Error ? error.message : "";

    if (
        message.includes("Invalid email or password") ||
        message.includes("Invalid credentials") ||
        message.includes("Unauthorized")
    ) {
        return 401;
    }
    if (
        message.includes("Access denied") ||
        message.includes("Forbidden") ||
        message.includes("not the owner")
    ) {
        return 403;
    }
    if (message.includes("already exists")) {
        return 409;
    }
    if (message.includes("not found")) {
        return 404;
    }
    if (
        message.includes("required") ||
        message.includes("must be") ||
        message.includes("at least") ||
        message.includes("cannot be") ||
        message.includes("Invalid")
    ) {
        return 400;
    }
    return 500;
};

export const errorHandler = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
): void => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors ? { errors: err.errors } : {}),
        });
        return;
    }

    const pgError =
        typeof err === "object" && err !== null
            ? (err as { code?: string; message?: string })
            : undefined;

    if (pgError?.code === "23505") {
        res.status(409).json({
            success: false,
            message: "Resource already exists",
        });
        return;
    }

    if (pgError?.code === "22P02") {
        res.status(400).json({
            success: false,
            message: "Invalid identifier format",
        });
        return;
    }

    const statusCode = getStatusCode(err);

    if (statusCode >= 500) {
        console.error("Unhandled error:", err);
    }

    res.status(statusCode).json({
        success: false,
        message:
            statusCode >= 500
                ? "Internal server error"
                : err instanceof Error
                  ? err.message
                  : "Request failed",
    });
};

export const notFoundHandler = (_req: Request, res: Response): void => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
};