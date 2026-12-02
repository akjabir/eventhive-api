import dotenv from "dotenv";
import type { StringValue } from "ms";

dotenv.config();

export default {
    jwt_secret: process.env.JWT_SECRET as string,
    jwt_expires_in: (process.env.JWT_EXPIRES_IN || "7d") as StringValue,
};