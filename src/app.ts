import express, { type Request, type Response } from "express";
import { authRoutes } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

const app = express();
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "AK Jabir",
  });
});


app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.use(notFoundHandler);
app.use(errorHandler);


export default app;