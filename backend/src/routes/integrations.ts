import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { integrationsStore } from "../store/memoryStore.js";

export async function integrationRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
) {
  // GET /api/integrations - List all available integrations
  fastify.get("/integrations", async (request, reply) => {
    const list = Array.from(integrationsStore.values());
    return list;
  });

  // POST /api/integrations/:id/connect - Connect/activate an integration
  fastify.post<{ Params: { id: string } }>(
    "/integrations/:id/connect",
    async (request, reply) => {
      const { id } = request.params;
      const integration = integrationsStore.get(id);

      if (!integration) {
        return reply.status(404).send({ error: "Integration not found" });
      }

      // Toggle status to connected
      integration.status = "connected";
      integration.lastSyncTime = new Date().toISOString();
      integrationsStore.set(id, integration);

      return integration;
    },
  );

  // GET /api/integrations/connected - List connected integrations
  fastify.get("/integrations/connected", async (request, reply) => {
    const list = Array.from(integrationsStore.values());
    const connected = list.filter((item) => item.status === "connected");
    return connected;
  });
}
