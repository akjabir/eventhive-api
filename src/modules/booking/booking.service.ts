// import { pool } from "../../config/db";
// import { AppError } from "../../utils/appError";
// import type { IBookTicketPayload } from "./booking.interface";

// const parsePositiveInt = (rawValue: unknown, label: string): number => {
//     if (typeof rawValue === "number") {
//         if (!Number.isInteger(rawValue) || rawValue <= 0) {
//             throw new AppError(`${label} must be a positive integer`, 400);
//         }
//         return rawValue;
//     }

//     if (typeof rawValue === "string" && /^\d+$/.test(rawValue.trim())) {
//         const parsed = Number(rawValue.trim());
//         if (Number.isSafeInteger(parsed) && parsed > 0) {
//             return parsed;
//         }
//     }

//     throw new AppError(`Invalid ${label}`, 400);
// };

// const bookTicketsIntoDB = async (
//     userId: number,
//     payload: Partial<IBookTicketPayload> | undefined,
// ) => {
//     if (!payload || typeof payload !== "object") {
//         throw new AppError("Request body is required", 400);
//     }

//     const eventId = parsePositiveInt(payload.event_id, "event_id");
//     const ticketsBooked = parsePositiveInt(payload.tickets_booked, "tickets_booked");

//     const client = await pool.connect();

//     try {
//         await client.query("BEGIN");

//         const eventResult = await client.query(
//             `
//             SELECT id, organizer_id, date, price, available_seats
//             FROM events
//             WHERE id = $1
//             FOR UPDATE
//             `,
//             [eventId],
//         );

//         if (eventResult.rowCount === 0) {
//             throw new AppError("Event not found", 404);
//         }

//         const event = eventResult.rows[0];

//         if (Number(event.organizer_id) === Number(userId)) {
//             throw new AppError("Organizers cannot book their own events", 403);
//         }

//         const eventDate = new Date(event.date);
//         if (Number.isNaN(eventDate.getTime()) || eventDate.getTime() <= Date.now()) {
//             throw new AppError("Cannot book tickets for an event that has already passed", 400);
//         }

//         if (Number(event.available_seats) < ticketsBooked) {
//             throw new AppError("Insufficient available seats for this event", 400);
//         }

//         const updatedEventResult = await client.query(
//             `
//             UPDATE events
//             SET available_seats = available_seats - $1,
//                 updated_at = NOW()
//             WHERE id = $2 AND available_seats >= $1
//             RETURNING id, price
//             `,
//             [ticketsBooked, eventId],
//         );

//         if (updatedEventResult.rowCount === 0) {
//             throw new AppError("Insufficient available seats for this event", 400);
//         }

//         const totalPrice = (Number(event.price) * ticketsBooked).toFixed(2);

//         const bookingResult = await client.query(
//             `
//             INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
//             VALUES ($1, $2, $3, $4, 'confirmed')
//             RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at
//             `,
//             [eventId, userId, ticketsBooked, totalPrice],
//         );

//         await client.query("COMMIT");

//         return bookingResult.rows[0];
//     } catch (error) {
//         await client.query("ROLLBACK");
//         throw error;
//     } finally {
//         client.release();
//     }
// };

// const getUserBookingsFromDB = async (userId: number) => {
//     const result = await pool.query(
//         `
//         SELECT
//             b.id,
//             json_build_object(
//                 'id', e.id,
//                 'title', e.title,
//                 'date', e.date,
//                 'location', e.location
//             ) AS event,
//             b.tickets_booked,
//             b.total_price,
//             b.status,
//             b.created_at
//         FROM bookings b
//         INNER JOIN events e ON e.id = b.event_id
//         WHERE b.attendee_id = $1
//         ORDER BY b.created_at DESC, b.id DESC
//         `,
//         [userId],
//     );

//     return result.rows.map((row) => ({
//         id: row.id,
//         event: {
//             id: row.event.id,
//             title: row.event.title,
//             date: row.event.date,
//             location: row.event.location,
//         },
//         tickets_booked: row.tickets_booked,
//         total_price: row.total_price,
//         status: row.status,
//         created_at: row.created_at,
//     }));
// };

// const cancelBookingInDB = async (userId: number, rawBookingId: string | undefined) => {
//     const bookingId = parsePositiveInt(rawBookingId, "booking ID");

//     const client = await pool.connect();

//     try {
//         await client.query("BEGIN");

//         const bookingResult = await client.query(
//             `
//             SELECT
//                 b.id,
//                 b.event_id,
//                 b.attendee_id,
//                 b.tickets_booked,
//                 b.total_price,
//                 b.status,
//                 b.created_at,
//                 b.updated_at,
//                 e.date AS event_date
//             FROM bookings b
//             INNER JOIN events e ON e.id = b.event_id
//             WHERE b.id = $1
//             FOR UPDATE OF b
//             `,
//             [bookingId],
//         );

//         if (bookingResult.rowCount === 0) {
//             throw new AppError("Booking not found", 404);
//         }

//         const booking = bookingResult.rows[0];

//         if (Number(booking.attendee_id) !== Number(userId)) {
//             throw new AppError("You are not allowed to cancel this booking", 403);
//         }

//         if (booking.status === "cancelled") {
//             throw new AppError("Booking is already cancelled", 409);
//         }

//         const eventDate = new Date(booking.event_date);
//         if (Number.isNaN(eventDate.getTime()) || eventDate.getTime() <= Date.now()) {
//             throw new AppError("Cannot cancel a booking after the event has already passed", 400);
//         }

//         await client.query(
//             `
//             UPDATE events
//             SET available_seats = available_seats + $1,
//                 updated_at = NOW()
//             WHERE id = $2
//             `,
//             [booking.tickets_booked, booking.event_id],
//         );

//         const cancelledResult = await client.query(
//             `
//             UPDATE bookings
//             SET status = 'cancelled',
//                 updated_at = NOW()
//             WHERE id = $1
//             RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at
//             `,
//             [bookingId],
//         );

//         await client.query("COMMIT");

//         return cancelledResult.rows[0];
//     } catch (error) {
//         await client.query("ROLLBACK");
//         throw error;
//     } finally {
//         client.release();
//     }
// };

// export const bookingService = {
//     bookTicketsIntoDB,
//     getUserBookingsFromDB,
//     cancelBookingInDB,
// };