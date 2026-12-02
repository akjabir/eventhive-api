// import { pool } from "../../config/db"; // adjust path if needed
// import type {
//     ICreateEventPayload,
//     IEvent,
//     IEventWithOrganizer,
//     IOrganizerSummary,
//     IUpdateEventPayload,
// } from "./event.interface";

// const parsePositiveIntId = (rawId: string | undefined, label = "event ID"): number => {
//     if (!rawId || !/^\d+$/.test(rawId.trim())) {
//         throw new Error(`Invalid ${label}`);
//     }
//     const parsed = Number(rawId.trim());
//     if (!Number.isSafeInteger(parsed) || parsed <= 0) {
//         throw new Error(`Invalid ${label}`);
//     }
//     return parsed;
// };

// const createEventIntoDB = async (
//     payload: Partial<ICreateEventPayload> | undefined,
//     organizerId: number,
// ): Promise<IEvent> => {
//     if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
//         throw new Error("Request body is required");
//     }

//     if (typeof payload.title !== "string" || !payload.title.trim()) {
//         throw new Error("Title is required");
//     }

//     if (typeof payload.description !== "string" || !payload.description.trim()) {
//         throw new Error("Description is required");
//     }

//     if (typeof payload.category !== "string" || !payload.category.trim()) {
//         throw new Error("Category is required");
//     }

//     if (!payload.date || (typeof payload.date !== "string" && !(payload.date instanceof Date))) {
//         throw new Error("Valid date is required");
//     }

//     const parsedDate = new Date(payload.date);
//     if (Number.isNaN(parsedDate.getTime())) {
//         throw new Error("Date must be a valid ISO date string");
//     }

//     if (typeof payload.location !== "string" || !payload.location.trim()) {
//         throw new Error("Location is required");
//     }

//     const totalSeats = Number(payload.total_seats);
//     if (
//         typeof payload.total_seats === "boolean" ||
//         payload.total_seats === null ||
//         !Number.isInteger(totalSeats) ||
//         totalSeats <= 0
//     ) {
//         throw new Error("Total seats must be a positive integer");
//     }

//     const numericPrice = Number(payload.price);
//     if (
//         typeof payload.price === "boolean" ||
//         payload.price === null ||
//         payload.price === "" ||
//         Number.isNaN(numericPrice) ||
//         numericPrice < 0
//     ) {
//         throw new Error("Price must be a non-negative number");
//     }

//     const title = payload.title.trim();
//     const description = payload.description.trim();
//     const category = payload.category.trim();
//     const location = payload.location.trim();
//     const availableSeats = totalSeats;
//     const formattedPrice = numericPrice.toFixed(2);

//     const result = await pool.query<IEvent>(
//         `
//         INSERT INTO events (
//             title,
//             description,
//             category,
//             date,
//             location,
//             total_seats,
//             available_seats,
//             price,
//             organizer_id
//         )
//         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
//         RETURNING
//             id,
//             title,
//             description,
//             category,
//             date,
//             location,
//             total_seats,
//             available_seats,
//             price,
//             organizer_id,
//             created_at,
//             updated_at
//         `,
//         [
//             title,
//             description,
//             category,
//             parsedDate.toISOString(),
//             location,
//             totalSeats,
//             availableSeats,
//             formattedPrice,
//             organizerId,
//         ],
//     );

//     const createdEvent = result.rows[0];
//     if (!createdEvent) {
//         throw new Error("Failed to create event");
//     }

//     return createdEvent;
// };

// const getAllEventsFromDB = async (search?: string): Promise<IEvent[]> => {
//     const trimmedSearch = typeof search === "string" ? search.trim() : "";

//     if (trimmedSearch) {
//         const pattern = `%${trimmedSearch}%`;
//         const result = await pool.query<IEvent>(
//             `
//             SELECT
//                 id,
//                 title,
//                 description,
//                 category,
//                 date,
//                 location,
//                 total_seats,
//                 available_seats,
//                 price,
//                 organizer_id,
//                 created_at,
//                 updated_at
//             FROM events
//             WHERE title ILIKE $1 OR description ILIKE $1
//             ORDER BY created_at DESC, id DESC
//             `,
//             [pattern],
//         );
//         return result.rows;
//     }

//     const result = await pool.query<IEvent>(
//         `
//         SELECT
//             id,
//             title,
//             description,
//             category,
//             date,
//             location,
//             total_seats,
//             available_seats,
//             price,
//             organizer_id,
//             created_at,
//             updated_at
//         FROM events
//         ORDER BY created_at DESC, id DESC
//         `,
//     );

//     return result.rows;
// };

// const getSingleEventByIdFromDB = async (rawId: string | undefined): Promise<IEventWithOrganizer> => {
//     const eventId = parsePositiveIntId(rawId);

//     const eventResult = await pool.query<IEvent>(
//         `
//         SELECT
//             id,
//             title,
//             description,
//             category,
//             date,
//             location,
//             total_seats,
//             available_seats,
//             price,
//             organizer_id,
//             created_at,
//             updated_at
//         FROM events
//         WHERE id = $1
//         `,
//         [eventId],
//     );

//     const event = eventResult.rows[0];
//     if (!event) {
//         throw new Error("Event not found");
//     }

//     const organizerResult = await pool.query<IOrganizerSummary>(
//         `
//         SELECT id, name, email
//         FROM users
//         WHERE id = $1
//         `,
//         [event.organizer_id],
//     );

//     const organizer = organizerResult.rows[0];
//     if (!organizer) {
//         throw new Error("Event organizer not found");
//     }

//     return {
//         ...event,
//         organizer,
//     };
// };

// const updateEventIntoDB = async (
//     rawId: string | undefined,
//     payload: Partial<IUpdateEventPayload> | undefined,
//     requesterId: number,
//     requesterRole: string,
// ): Promise<IEvent> => {
//     const eventId = parsePositiveIntId(rawId);

//     if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
//         throw new Error("Request body is required");
//     }

//     const hasTitle = Object.prototype.hasOwnProperty.call(payload, "title") && payload.title !== undefined;
//     const hasDescription =
//         Object.prototype.hasOwnProperty.call(payload, "description") && payload.description !== undefined;
//     const hasCategory =
//         Object.prototype.hasOwnProperty.call(payload, "category") && payload.category !== undefined;
//     const hasDate = Object.prototype.hasOwnProperty.call(payload, "date") && payload.date !== undefined;
//     const hasLocation =
//         Object.prototype.hasOwnProperty.call(payload, "location") && payload.location !== undefined;
//     const hasTotalSeats =
//         Object.prototype.hasOwnProperty.call(payload, "total_seats") && payload.total_seats !== undefined;
//     const hasPrice = Object.prototype.hasOwnProperty.call(payload, "price") && payload.price !== undefined;

//     if (
//         !hasTitle &&
//         !hasDescription &&
//         !hasCategory &&
//         !hasDate &&
//         !hasLocation &&
//         !hasTotalSeats &&
//         !hasPrice
//     ) {
//         throw new Error("At least one updatable field is required");
//     }

//     const existingResult = await pool.query<IEvent>(
//         `
//         SELECT
//             id,
//             title,
//             description,
//             category,
//             date,
//             location,
//             total_seats,
//             available_seats,
//             price,
//             organizer_id,
//             created_at,
//             updated_at
//         FROM events
//         WHERE id = $1
//         `,
//         [eventId],
//     );

//     const existingEvent = existingResult.rows[0];
//     if (!existingEvent) {
//         throw new Error("Event not found");
//     }

//     if (requesterRole !== "organizer" || existingEvent.organizer_id !== requesterId) {
//         throw new Error("Forbidden: you are not the owner of this event");
//     }

//     const setClauses: string[] = [];
//     const values: unknown[] = [];

//     if (hasTitle) {
//         if (typeof payload.title !== "string" || !payload.title.trim()) {
//             throw new Error("Title must be a non-empty string");
//         }
//         values.push(payload.title.trim());
//         setClauses.push(`title = $${values.length}`);
//     }

//     if (hasDescription) {
//         if (typeof payload.description !== "string" || !payload.description.trim()) {
//             throw new Error("Description must be a non-empty string");
//         }
//         values.push(payload.description.trim());
//         setClauses.push(`description = $${values.length}`);
//     }

//     if (hasCategory) {
//         if (typeof payload.category !== "string" || !payload.category.trim()) {
//             throw new Error("Category must be a non-empty string");
//         }
//         values.push(payload.category.trim());
//         setClauses.push(`category = $${values.length}`);
//     }

//     if (hasDate) {
//         if (
//             !payload.date ||
//             (typeof payload.date !== "string" && !(payload.date instanceof Date))
//         ) {
//             throw new Error("Date must be a valid ISO date string");
//         }
//         const parsedDate = new Date(payload.date);
//         if (Number.isNaN(parsedDate.getTime())) {
//             throw new Error("Date must be a valid ISO date string");
//         }
//         values.push(parsedDate.toISOString());
//         setClauses.push(`date = $${values.length}`);
//     }

//     if (hasLocation) {
//         if (typeof payload.location !== "string" || !payload.location.trim()) {
//             throw new Error("Location must be a non-empty string");
//         }
//         values.push(payload.location.trim());
//         setClauses.push(`location = $${values.length}`);
//     }

//     if (hasTotalSeats) {
//         const newTotalSeats = Number(payload.total_seats);
//         if (
//             typeof payload.total_seats === "boolean" ||
//             payload.total_seats === null ||
//             !Number.isInteger(newTotalSeats) ||
//             newTotalSeats <= 0
//         ) {
//             throw new Error("Total seats must be a positive integer");
//         }

//         const soldResult = await pool.query<{ sold_tickets: string | number | null }>(
//             `
//             SELECT COALESCE(SUM(tickets_booked), 0) AS sold_tickets
//             FROM bookings
//             WHERE event_id = $1 AND status = 'confirmed'
//             `,
//             [eventId],
//         );

//         const soldTickets = Number(soldResult.rows[0]?.sold_tickets ?? 0);
//         const nextAvailableSeats = newTotalSeats - soldTickets;

//         if (nextAvailableSeats < 0) {
//             throw new Error(
//                 `Total seats cannot be less than confirmed tickets already sold (${soldTickets})`,
//             );
//         }

//         values.push(newTotalSeats);
//         setClauses.push(`total_seats = $${values.length}`);

//         values.push(nextAvailableSeats);
//         setClauses.push(`available_seats = $${values.length}`);
//     }

//     if (hasPrice) {
//         const numericPrice = Number(payload.price);
//         if (
//             typeof payload.price === "boolean" ||
//             payload.price === null ||
//             payload.price === "" ||
//             Number.isNaN(numericPrice) ||
//             numericPrice < 0
//         ) {
//             throw new Error("Price must be a non-negative number");
//         }
//         values.push(numericPrice.toFixed(2));
//         setClauses.push(`price = $${values.length}`);
//     }

//     setClauses.push("updated_at = NOW()");

//     values.push(eventId);
//     const idPlaceholder = `$${values.length}`;

//     const updateResult = await pool.query<IEvent>(
//         `
//         UPDATE events
//         SET ${setClauses.join(", ")}
//         WHERE id = ${idPlaceholder}
//         RETURNING
//             id,
//             title,
//             description,
//             category,
//             date,
//             location,
//             total_seats,
//             available_seats,
//             price,
//             organizer_id,
//             created_at,
//             updated_at
//         `,
//         values,
//     );

//     const updatedEvent = updateResult.rows[0];
//     if (!updatedEvent) {
//         throw new Error("Failed to update event");
//     }

//     return updatedEvent;
// };

// const deleteEventFromDB = async (
//     rawId: string | undefined,
//     requesterId: number,
//     requesterRole: string,
// ): Promise<null> => {
//     const eventId = parsePositiveIntId(rawId);

//     const existingResult = await pool.query<{ id: number; organizer_id: number }>(
//         `
//         SELECT id, organizer_id
//         FROM events
//         WHERE id = $1
//         `,
//         [eventId],
//     );

//     const existingEvent = existingResult.rows[0];
//     if (!existingEvent) {
//         throw new Error("Event not found");
//     }

//     if (requesterRole !== "organizer" || existingEvent.organizer_id !== requesterId) {
//         throw new Error("Forbidden: you are not the owner of this event");
//     }

//     const confirmedResult = await pool.query<{ count: string | number }>(
//         `
//         SELECT COUNT(*) AS count
//         FROM bookings
//         WHERE event_id = $1 AND status = 'confirmed'
//         `,
//         [eventId],
//     );

//     const confirmedCount = Number(confirmedResult.rows[0]?.count ?? 0);
//     if (confirmedCount > 0) {
//         throw new Error("Cannot delete event with confirmed bookings");
//     }

//     await pool.query(
//         `
//         DELETE FROM events
//         WHERE id = $1
//         `,
//         [eventId],
//     );

//     return null;
// };

// export const eventService = {
//     createEventIntoDB,
//     getAllEventsFromDB,
//     getSingleEventByIdFromDB,
//     updateEventIntoDB,
//     deleteEventFromDB,
// };