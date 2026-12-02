export type TErrorDetail = {
    field?: string;
    message: string;
};

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly isOperational: boolean;
    public readonly errors?: TErrorDetail[] | undefined;

    constructor(
        message: string,
        statusCode = 500,
        errors?: TErrorDetail[],
        isOperational = true,
    ) {
        super(message);
        this.statusCode = statusCode;
        if (errors !== undefined) {
            this.errors = errors;
        }
        this.isOperational = isOperational;
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}

export class NotFoundError extends AppError {
    constructor(message = "Resource not found") {
        super(message, 404);
    }
}

export class ForbiddenError extends AppError {
    constructor(message = "Forbidden: insufficient permissions") {
        super(message, 403);
    }
}