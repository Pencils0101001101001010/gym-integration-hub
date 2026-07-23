import Fastify from "fastify";
import cors from "@fastify/cors";
import { integrationRoutes } from "./routes/integrations.js";
import { webhookRoutes } from "./routes/webhooks.js";
import { syncRoutes } from "./routes/sync.js";

const fastify = Fastify({ logger: true });

await fastify.register(cors, {
  origin: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
});

fastify.register(integrationRoutes, { prefix: "/api" });
fastify.register(webhookRoutes, { prefix: "/api" });
fastify.register(syncRoutes, { prefix: "/api" });
const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: "0.0.0.0" });
    console.log("Server running successfully");
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
