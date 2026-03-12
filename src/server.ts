import "dotenv/config";
import { createApp } from "./app";
import { config } from "./config/env";
import { logger } from "./config/logger";
import { connectDatabase, disconnectDatabase } from "./config/database";

async function bootstrap(): Promise<void> {
  try {
    // Connect to database
    logger.info("Connecting to MongoDB...");
    await connectDatabase();

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.PORT, () => {
      logger.info(`
╔═══════════════════════════════════════╗
║   🚀 Server Started Successfully      ║
╠═══════════════════════════════════════╣
║                                       ║
║   Environment: ${config.NODE_ENV.toUpperCase().padEnd(22)} ║
║   Port: ${config.PORT.toString().padEnd(29)} ║
║   API URL: ${config.API_URL.padEnd(26)} ║
║                                       ║
╚═══════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`📛 ${signal} received. Starting graceful shutdown...`);

      server.close(async () => {
        await disconnectDatabase();
        logger.info("✅ Server shut down gracefully");
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error("❌ Forced shutdown due to timeout");
        process.exit(1);
      }, 10000);
    };

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));

    process.on("uncaughtException", (error) => {
      logger.error("❌ Uncaught Exception:", error);
      process.exit(1);
    });

    process.on("unhandledRejection", (reason) => {
      logger.error("❌ Unhandled Rejection:", reason);
      process.exit(1);
    });
  } catch (error) {
    logger.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

// Start the server
bootstrap();
