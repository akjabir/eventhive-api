// import { Router } from "express";
// import { authenticate, authorizeRoles } from "../../middleware/auth.middleware"; // adjust path if needed
// import { eventController } from "./event.controller";

// const router = Router();

// router.get("/", eventController.getAllEvents);
// router.get("/:id", eventController.getSingleEventById);
// router.post("/", authenticate, authorizeRoles("organizer"), eventController.createEvent);
// router.put("/:id", authenticate, authorizeRoles("organizer"), eventController.updateEvent);
// router.delete("/:id", authenticate, authorizeRoles("organizer"), eventController.deleteEvent);

// export const eventRoute = router;