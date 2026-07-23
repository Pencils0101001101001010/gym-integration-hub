import type { Integration, Webhook, SyncJob } from "../interfaces/types.js";

// Pre-populate with required integrations
export const integrationsStore = new Map<string, Integration>([
  [
    "strava",
    {
      id: "strava",
      name: "Strava",
      status: "disconnected",
      lastSyncTime: null,
    },
  ],
  [
    "myfitnesspal",
    {
      id: "myfitnesspal",
      name: "MyFitnessPal",
      status: "disconnected",
      lastSyncTime: null,
    },
  ],
  [
    "applehealth",
    {
      id: "applehealth",
      name: "Apple Health",
      status: "disconnected",
      lastSyncTime: null,
    },
  ],
  [
    "googlefit",
    {
      id: "googlefit",
      name: "Google Fit",
      status: "disconnected",
      lastSyncTime: null,
    },
  ],
]);

export const webhooksStore = new Map<string, Webhook>();
export const syncJobsStore = new Map<string, SyncJob>();
