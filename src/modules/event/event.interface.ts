// export interface IOrganizerSummary {
//     id: number;
//     name: string;
//     email: string;
// }

// export interface IEvent {
//     id: number;
//     title: string;
//     description: string;
//     category: string;
//     date: string | Date;
//     location: string;
//     total_seats: number;
//     available_seats: number;
//     price: string;
//     organizer_id: number;
//     created_at: string | Date;
//     updated_at: string | Date;
// }

// export interface IEventWithOrganizer extends IEvent {
//     organizer: IOrganizerSummary;
// }

// export interface ICreateEventPayload {
//     title: string;
//     description: string;
//     category: string;
//     date: string | Date;
//     location: string;
//     total_seats: number;
//     price: number | string;
// }

// export interface IUpdateEventPayload {
//     title?: string;
//     description?: string;
//     category?: string;
//     date?: string | Date;
//     location?: string;
//     total_seats?: number;
//     price?: number | string;
// }