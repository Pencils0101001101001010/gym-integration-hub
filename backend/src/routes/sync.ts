import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { syncJobsStore, integrationsStore } from "../store/memoryStore.js";
import type { SyncJob } from "../interfaces/types.js";
import crypto from "node:crypto";

export async function syncRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
) {
  // POST /api/sync/trigger - Trigger a data sync
  fastify.post<{
    Body: {
      integrationId: string;
      dataType: "members" | "workouts" | "classes";
    };
  }>("/sync/trigger", async (request, reply) => {
    const { integrationId, dataType } = request.body;

    // Input Validation
    if (!integrationId || !dataType) {
      return reply
        .status(400)
        .send({ error: "Missing integrationId or dataType" });
    }

    const validDataTypes = ["members", "workouts", "classes"];
    if (!validDataTypes.includes(dataType)) {
      return reply.status(400).send({
        error: "dataType must be 'members', 'workouts', or 'classes'",
      });
    }

    const integration = integrationsStore.get(integrationId);
    if (!integration) {
      return reply.status(404).send({ error: "Integration not found" });
    }

    // Generate a job ID and initialize as pending
    const jobId = `job_${crypto.randomUUID()}`;
    const newJob: SyncJob = { jobId, status: "pending", dataType };
    syncJobsStore.set(jobId, newJob);

    // Simulate an asynchronous sync process completing shortly after triggering
    integration.status = "syncing";

    setTimeout(() => {
      const currentJob = syncJobsStore.get(jobId);
      if (currentJob) {
        currentJob.status = "completed";
        syncJobsStore.set(jobId, currentJob);
      }
      integration.status = "connected";
      integration.lastSyncTime = new Date().toISOString();
    }, 3000);

    return reply.status(202).send({ jobId, status: "pending" });
  });

  // GET /api/sync/:jobId/status - Fetch the status of a sync job
  fastify.get<{ Params: { jobId: string } }>(
    "/sync/:jobId/status",
    async (request, reply) => {
      const { jobId } = request.params;
      const job = syncJobsStore.get(jobId);

      if (!job) {
        return reply.status(404).send({ error: "Sync job not found" });
      }

      return { jobId: job.jobId, status: job.status };
    },
  );
}
