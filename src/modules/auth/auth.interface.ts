export type UserRole = "attendee" | "organizer";

export interface IUser {
    id?: number;
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    created_at?: string | Date;
    updated_at?: string | Date;
}

export interface ILoginPayload {
    email: string;
    password: string;
}
