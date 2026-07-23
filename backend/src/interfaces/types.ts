export interface Integration {
  id: string;
  name: string;
  status: "connected" | "disconnected" | "syncing";
  lastSyncTime: string | null;
}

export interface Webhook {
  id: string;
  integrationId: string;
  eventType: string;
  callbackUrl: string;
}

export interface SyncJob {
  jobId: string;
  status: "pending" | "completed" | "failed";
  dataType: "members" | "workouts" | "classes";
}
