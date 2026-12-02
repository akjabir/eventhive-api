import type { NextFunction, Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import type { ILoginPayload, IUser } from "./auth.interface";
import { authService } from "./auth.service";

const createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const payload = req.body as Partial<IUser> | undefined;
        const user = await authService.createUserIntoDB(payload);

        return sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "User registered successfully",
            data: user,
        });
    } catch (error: unknown) {
        return next(error);
    }
};

const loginUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const payload = req.body as Partial<ILoginPayload> | undefined;
        const result = await authService.loginUserIntoDB(payload as ILoginPayload);

        return sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Login successful",
            data: result,
        });
    } catch (error: unknown) {
        return next(error);
    }
};

export const authController = {
    createUser,
    loginUser,
};