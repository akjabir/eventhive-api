import app from "./app";
import config from "./config/env";
import { initDB } from "./config/db";

const main = async () => {
  try {
    await initDB();

    app.listen(config.port, () => {
      console.log(`The Express server is running on the port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

main();