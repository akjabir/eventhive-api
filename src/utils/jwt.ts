import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../config/env";
import type { AuthUserPayload } from "../type/express";

export const signAuthToken = (payload: { id: number | string; role: string }): string => {
    const options: SignOptions = {};

    if (config.jwt_expires_in !== undefined) {
        options.expiresIn = config.jwt_expires_in;
    }

    return jwt.sign(payload, config.jwt_secret, options);
};

export const verifyAuthToken = (token: string): AuthUserPayload => {
    const decoded = jwt.verify(token, config.jwt_secret);

    if (
        typeof decoded !== "object" ||
        decoded === null ||
        !(typeof decoded.id === "string" || typeof decoded.id === "number") ||
        decoded.id === "" ||
        typeof decoded.role !== "string"
    ) {
        throw new Error("Invalid token payload");
    }

    return decoded as AuthUserPayload;
};

export const jwtHelpers = {
    signAuthToken,
    verifyAuthToken,
};