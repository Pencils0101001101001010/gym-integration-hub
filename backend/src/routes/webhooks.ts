import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { webhooksStore, integrationsStore } from "../store/memoryStore.js";
import type { Webhook } from "../interfaces/types.js";
import crypto from "node:crypto";

export async function webhookRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
) {
  // POST /api/webhooks - Register a new webhook

  fastify.post<{ Body: Omit<Webhook, "id"> }>(
    "/webhooks",
    async (request, reply) => {
      const { integrationId, eventType, callbackUrl } = request.body;

      // Simple Input Validation (Evaluation Requirement)
      if (!integrationId || !eventType || !callbackUrl) {
        return reply.status(400).send({
          error:
            "All fields are required: integrationId, eventType, or callbackUrl",
        });
      }

      // Verify the integration actually exists
      if (!integrationsStore.has(integrationId)) {
        return reply.status(404).send({
          error: `Integration with ID '${integrationId}' does not exist`,
        });
      }

      const id = `wh_${crypto.randomUUID()}`;

      const newWebhook: Webhook = { id, integrationId, eventType, callbackUrl };

      webhooksStore.set(id, newWebhook);
      return reply.status(201).send(newWebhook);
    },
  );

  // GET /api/webhooks - List all registered webhooks
  fastify.get("/webhooks", async (request, reply) => {
    return Array.from(webhooksStore.values());
  });

  // DELETE /api/webhooks/:id - Remove a webhook
  fastify.delete<{ Params: { id: string } }>(
    "/webhooks/:id",
    async (request, reply) => {
      const { id } = request.params;

      if (!webhooksStore.has(id)) {
        return reply.status(404).send({ error: "Webhook not found" });
      }

      webhooksStore.delete(id);
      return reply
        .status(200)
        .send({ success: true, message: `Webhook ${id} removed` });
    },
  );
}
