import { createApp } from "./app.js";
import { initDatabase } from "./db/index.js";
import { config } from "./config/index.js";

async function start() {
  try {
    console.log("Initializing database...");
    await initDatabase();

    const app = createApp();

    app.listen(config.port, () => {
      console.log(`Server running on http://localhost:${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
      console.log(`Storage: ${config.storage.type}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

start();
