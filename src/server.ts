import app from "./app";
import config from "./config/env";
import { initDB } from "./config/db";


let dbPromise: Promise<void> | undefined;

const ensureDB = () => {
  if (!dbPromise) {
    dbPromise = initDB();
  }
  return dbPromise;
};


export default async function handler(req: any, res: any) {
  try {
    await ensureDB();
    return app(req, res);
  } catch (error) {
    console.error("Database initialization failed:", error);

    return res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
}


if (!process.env.VERCEL) {
  ensureDB()
    .then(() => {
      app.listen(config.port, () => {
        console.log(
          `The Express server is running on port ${config.port}`
        );
      });
    })
    .catch((error) => {
      console.error("Failed to start server:", error);
      process.exit(1);
    });
}
