import type { JwtPayload } from "jsonwebtoken";

export type TUserRole = "attendee" | "organizer";

export interface AuthUserPayload extends JwtPayload {
  id: number | string;
  role: TUserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
    }
  }
}

export {};