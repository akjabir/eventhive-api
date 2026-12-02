// import type { Request, Response } from "express";
// import sendResponse from "../../utils/sendResponse";
// import type { ICreateEventPayload, IUpdateEventPayload } from "./event.interface";
// import { eventService } from "./event.service";
// import { getStatusCode } from "../../middleware/error.middleware";


// const createEvent = async (req: Request, res: Response) => {
//     try {
//         if (!req.user) {
//             return sendResponse(res, {
//                 statusCode: 401,
//                 success: false,
//                 message: "Unauthorized: missing or invalid token",
//                 error: "Unauthorized: missing or invalid token",
//             });
//         }

//         if (req.user.role !== "organizer") {
//             return sendResponse(res, {
//                 statusCode: 403,
//                 success: false,
//                 message: "Forbidden: organizer role required",
//                 error: "Forbidden: organizer role required",
//             });
//         }

//         const payload = req.body as Partial<ICreateEventPayload> | undefined;
//         const createdEvent = await eventService.createEventIntoDB(payload, req.user.id);

//         return sendResponse(res, {
//             statusCode: 201,
//             success: true,
//             message: "Event created successfully",
//             data: createdEvent,
//         });
//     } catch (error: unknown) {
//         const statusCode = getStatusCode(error);
//         const message = error instanceof Error ? error.message : "Something went wrong";

//         return sendResponse(res, {
//             statusCode,
//             success: false,
//             message,
//             error: statusCode >= 500 ? null : message,
//         });
//     }
// };

// const getAllEvents = async (req: Request, res: Response) => {
//     try {
//         const rawSearch = req.query.search;
//         const search = typeof rawSearch === "string" ? rawSearch : undefined;
//         const events = await eventService.getAllEventsFromDB(search);

//         return sendResponse(res, {
//             statusCode: 200,
//             success: true,
//             message: "Events retrieved successfully",
//             data: events,
//         });
//     } catch (error: unknown) {
//         const statusCode = getStatusCode(error);
//         const message = error instanceof Error ? error.message : "Something went wrong";

//         return sendResponse(res, {
//             statusCode,
//             success: false,
//             message,
//             error: statusCode >= 500 ? null : message,
//         });
//     }
// };

// const getSingleEventById = async (req: Request, res: Response) => {
//     try {
//         const idParam = typeof req.params.id === "string" ? req.params.id : undefined;
//         const event = await eventService.getSingleEventByIdFromDB(idParam);

//         return sendResponse(res, {
//             statusCode: 200,
//             success: true,
//             message: "Event retrieved successfully",
//             data: event,
//         });
//     } catch (error: unknown) {
//         const statusCode = getStatusCode(error);
//         const message = error instanceof Error ? error.message : "Something went wrong";

//         return sendResponse(res, {
//             statusCode,
//             success: false,
//             message,
//             error: statusCode >= 500 ? null : message,
//         });
//     }
// };

// const updateEvent = async (req: Request, res: Response) => {
//     try {
//         if (!req.user) {
//             return sendResponse(res, {
//                 statusCode: 401,
//                 success: false,
//                 message: "Unauthorized: missing or invalid token",
//                 error: "Unauthorized: missing or invalid token",
//             });
//         }

//         if (req.user.role !== "organizer") {
//             return sendResponse(res, {
//                 statusCode: 403,
//                 success: false,
//                 message: "Forbidden: organizer role required",
//                 error: "Forbidden: organizer role required",
//             });
//         }

//         const idParam = typeof req.params.id === "string" ? req.params.id : undefined;
//         const payload = req.body as Partial<IUpdateEventPayload> | undefined;
//         const updatedEvent = await eventService.updateEventIntoDB(
//             idParam,
//             payload,
//             req.user.id,
//             req.user.role,
//         );

//         return sendResponse(res, {
//             statusCode: 200,
//             success: true,
//             message: "Event updated successfully",
//             data: updatedEvent,
//         });
//     } catch (error: unknown) {
//         const statusCode = getStatusCode(error);
//         const message = error instanceof Error ? error.message : "Something went wrong";

//         return sendResponse(res, {
//             statusCode,
//             success: false,
//             message,
//             error: statusCode >= 500 ? null : message,
//         });
//     }
// };

// const deleteEvent = async (req: Request, res: Response) => {
//     try {
//         if (!req.user) {
//             return sendResponse(res, {
//                 statusCode: 401,
//                 success: false,
//                 message: "Unauthorized: missing or invalid token",
//                 error: "Unauthorized: missing or invalid token",
//             });
//         }

//         if (req.user.role !== "organizer") {
//             return sendResponse(res, {
//                 statusCode: 403,
//                 success: false,
//                 message: "Forbidden: organizer role required",
//                 error: "Forbidden: organizer role required",
//             });
//         }

//         const idParam = typeof req.params.id === "string" ? req.params.id : undefined;
//         await eventService.deleteEventFromDB(idParam, req.user.id, req.user.role);

//         return sendResponse(res, {
//             statusCode: 200,
//             success: true,
//             message: "Event deleted successfully",
//             data: null,
//         });
//     } catch (error: unknown) {
//         const statusCode = getStatusCode(error);
//         const message = error instanceof Error ? error.message : "Something went wrong";

//         return sendResponse(res, {
//             statusCode,
//             success: false,
//             message,
//             error: statusCode >= 500 ? null : message,
//         });
//     }
// };

// export const eventController = {
//     createEvent,
//     getAllEvents,
//     getSingleEventById,
//     updateEvent,
//     deleteEvent,
// };