// import { Router } from "express";
// import { authenticate, authorizeRoles } from "../../middleware/auth.middleware";
// import { bookingController } from "./booking.controller";

// const router = Router();

// router.post("/", authenticate,authorizeRoles("attendee", "organizer"), bookingController.createBooking);

// router.get("/", authenticate, bookingController.getMyBookings);

// router.patch("/:id/cancel", authenticate, bookingController.cancelBooking);

// export const bookingRoute = router;