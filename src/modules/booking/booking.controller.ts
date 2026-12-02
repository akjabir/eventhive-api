// import type { Request, Response } from "express";
// import sendResponse from "../../utils/sendResponse";
// import type { IBookTicketPayload } from "./booking.interface";
// import { bookingService } from "./booking.service";
// import { catchAsync } from "../../utils/catchAsync";

// const createBooking = catchAsync(async (req: Request, res: Response) => {
//     const userId = Number(req.user?.id);
//     const payload = req.body as Partial<IBookTicketPayload> | undefined;
//     const booking = await bookingService.bookTicketsIntoDB(userId, payload);

//     return sendResponse(res, {
//         statusCode: 201,
//         success: true,
//         message: "Tickets booked successfully",
//         data: booking,
//     });
// });

// const getMyBookings = catchAsync(async (req: Request, res: Response) => {
//     const userId = Number(req.user?.id);
//     const bookings = await bookingService.getUserBookingsFromDB(userId);

//     return sendResponse(res, {
//         statusCode: 200,
//         success: true,
//         message: "Bookings retrieved successfully",
//         data: bookings,
//     });
// });

// const cancelBooking = catchAsync(async (req: Request, res: Response) => {
//     const userId = Number(req.user?.id);
//     const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
//     const booking = await bookingService.cancelBookingInDB(userId, id);

//     return sendResponse(res, {
//         statusCode: 200,
//         success: true,
//         message: "Booking cancelled successfully",
//         data: booking,
//     });
// });

// export const bookingController = {
//     createBooking,
//     getMyBookings,
//     cancelBooking,
// };