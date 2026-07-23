import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  TextInput,
  ScrollView,
} from "react-native";

interface Integration {
  id: string;
  name: string;
  status: "connected" | "disconnected" | "syncing";
  lastSyncTime: string | null;
}

interface Webhook {
  id: string;
  integrationId: string;
  eventType: string;
  callbackUrl: string;
}

const API_URL = "http://localhost:3000/api";

export default function App() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Form State for Webhooks
  const [selectedIntegration, setSelectedIntegration] =
    useState<string>("strava");
  const [eventType, setEventType] = useState<string>("workout.created");
  const [callbackUrl, setCallbackUrl] = useState<string>("https://mygym.com");

  // Tracking individual sync job processing statuses
  const [syncingJobs, setSyncingJobs] = useState<Record<string, boolean>>({});

  const fetchData = async () => {
    try {
      setLoading(true);
      const [intRes, whRes] = await Promise.all([
        fetch(`${API_URL}/integrations`),
        fetch(`${API_URL}/webhooks`),
      ]);
      const intData = await intRes.json();
      const whData = await whRes.json();
      setIntegrations(intData);
      setWebhooks(whData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleConnect = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/integrations/${id}/connect`, {
        method: "POST",
      });
      if (response.ok) fetchData();
    } catch (error) {
      console.error("Error connecting integration:", error);
    }
  };

  // TRIGGER SYNC JOB LOGIC (Long-polling simulation)
  const handleTriggerSync = async (integrationId: string) => {
    try {
      setSyncingJobs((prev) => ({ ...prev, [integrationId]: true }));

      const response = await fetch(`${API_URL}/sync/trigger`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ integrationId, dataType: "workouts" }),
      });

      if (!response.ok) throw new Error("Sync failed to trigger");
      const { jobId } = await response.json();

      // Long-poll status check function until status returns "completed"
      const checkStatus = setInterval(async () => {
        try {
          const statusRes = await fetch(`${API_URL}/sync/${jobId}/status`);
          const statusData = await statusRes.json();

          if (statusData.status === "completed") {
            clearInterval(checkStatus);
            setSyncingJobs((prev) => ({ ...prev, [integrationId]: false }));
            fetchData();
          }
        } catch (err) {
          clearInterval(checkStatus);
          setSyncingJobs((prev) => ({ ...prev, [integrationId]: false }));
        }
      }, 1000);
    } catch (error) {
      console.error("Sync Error:", error);
      setSyncingJobs((prev) => ({ ...prev, [integrationId]: false }));
    }
  };

  // WEBHOOK REGISTER LOGIC
  const handleCreateWebhook = async () => {
    if (!callbackUrl || !eventType) return alert("Please fill in all fields");
    try {
      const response = await fetch(`${API_URL}/webhooks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          integrationId: selectedIntegration,
          eventType,
          callbackUrl,
        }),
      });
      if (response.ok) {
        fetchData();
        setCallbackUrl("https://mygym.com"); // Reset field input safely
      } else {
        const err = await response.json();
        alert(err.error || "Failed to create webhook");
      }
    } catch (error) {
      console.error("Error making webhook:", error);
    }
  };

  // WEBHOOK REMOVAL LOGIC
  const handleDeleteWebhook = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/webhooks/${id}`, {
        method: "DELETE",
      });
      if (response.ok) fetchData();
    } catch (error) {
      console.error("Error deleting webhook:", error);
    }
  };

  if (loading && integrations.length === 0) {
    return (
      <ActivityIndicator size="large" color="#007bff5b" style={styles.loader} />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header App Banner */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Gym Integration Hub</Text>
          <Text style={styles.headerSubtitle}>
            Manage real-time data sync profiles
          </Text>
        </View>

        {/* INTEGRATION MANAGER CARDS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fitness Platforms</Text>
          {integrations.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.integrationName}>{item.name}</Text>
                <Text
                  style={[
                    styles.statusText,
                    item.status === "connected" || syncingJobs[item.id]
                      ? styles.statusConnected
                      : styles.statusDisconnected,
                  ]}
                >
                  •{" "}
                  {syncingJobs[item.id]
                    ? "SYNCING DATA..."
                    : item.status.toUpperCase()}
                </Text>
                {item.lastSyncTime && (
                  <Text style={styles.timeText}>
                    Synced: {new Date(item.lastSyncTime).toLocaleTimeString()}
                  </Text>
                )}
              </View>

              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[
                    styles.button,
                    item.status === "connected"
                      ? styles.buttonConnected
                      : styles.buttonDisconnected,
                  ]}
                  onPress={() => handleConnect(item.id)}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      item.status === "connected" && { color: "#8E8E93" },
                    ]}
                  >
                    {item.status === "connected" ? "Disconnect" : "Connect"}
                  </Text>
                </TouchableOpacity>

                {item.status === "connected" && (
                  <TouchableOpacity
                    style={[
                      styles.syncButton,
                      syncingJobs[item.id] && { backgroundColor: "#FF9500" },
                    ]}
                    onPress={() => handleTriggerSync(item.id)}
                    disabled={syncingJobs[item.id]}
                  >
                    <Text style={styles.syncButtonText}>
                      {syncingJobs[item.id] ? "Processing" : "Sync Data"}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>

        {/*  WEBHOOK EVENT CREATION PANEL */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Register Webhook Route</Text>
          <View style={styles.formCard}>
            <Text style={styles.label}>Target Provider Platform</Text>
            <View style={styles.pickerRow}>
              {["strava", "myfitnesspal", "applehealth", "googlefit"].map(
                (platform) => (
                  <TouchableOpacity
                    key={platform}
                    style={[
                      styles.pickerTab,
                      selectedIntegration === platform &&
                        styles.pickerTabActive,
                    ]}
                    onPress={() => setSelectedIntegration(platform)}
                  >
                    <Text
                      style={[
                        styles.pickerText,
                        selectedIntegration === platform &&
                          styles.pickerTextActive,
                      ]}
                    >
                      {platform}
                    </Text>
                  </TouchableOpacity>
                ),
              )}
            </View>

            <Text style={styles.label}>Event Action Trigger Type</Text>
            <TextInput
              style={styles.input}
              value={eventType}
              onChangeText={setEventType}
              placeholder="e.g., workout.created"
            />

            <Text style={styles.label}>Data Destination Callback URL</Text>
            <TextInput
              style={styles.input}
              value={callbackUrl}
              onChangeText={setCallbackUrl}
              placeholder="https://..."
            />

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleCreateWebhook}
            >
              <Text style={styles.submitButtonText}>Add Event Listener</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ACTIVE WEBHOOK FEED MONITOR */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Active Webhook Listeners ({webhooks.length})
          </Text>
          {webhooks.length === 0 ? (
            <Text style={styles.emptyText}>No webhooks configured yet.</Text>
          ) : (
            webhooks.map((wh) => (
              <View key={wh.id} style={styles.webhookCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.whTitle}>
                    {wh.integrationId.toUpperCase()} ➔ {wh.eventType}
                  </Text>
                  <Text style={styles.whUrl}>{wh.callbackUrl}</Text>
                  <Text style={styles.whId}>ID: {wh.id}</Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteWebhook(wh.id)}
                >
                  <Text style={styles.deleteButtonText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  scrollContainer: { paddingBottom: 40 },
  header: {
    padding: 20,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
  },
  headerTitle: { fontSize: 24, fontWeight: "700", color: "#1C1C1E" },
  headerSubtitle: { fontSize: 14, color: "#8E8E93", marginTop: 4 },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#3A3A3C",
    marginBottom: 12,
    marginLeft: 4,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  integrationName: { fontSize: 18, fontWeight: "600", color: "#1C1C1E" },
  statusText: { fontSize: 12, fontWeight: "600", marginTop: 4 },
  timeText: { fontSize: 11, color: "#8E8E93", marginTop: 2 },
  statusConnected: { color: "#34C759" },
  statusDisconnected: { color: "#FF3B30" },
  buttonGroup: { alignItems: "flex-end", gap: 6 },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
    width: 100,
    alignItems: "center",
  },
  buttonDisconnected: { backgroundColor: "#007AFF" },
  buttonConnected: { backgroundColor: "#E5E5EA" },
  buttonText: { color: "#FFFFFF", fontWeight: "600", fontSize: 13 },
  syncButton: {
    backgroundColor: "#34C759",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
    width: 100,
    alignItems: "center",
  },
  syncButtonText: { color: "#FFFFFF", fontWeight: "600", fontSize: 13 },
  formCard: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 16 },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8E8E93",
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: "#F2F2F7",
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: "#1C1C1E",
  },
  pickerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 4,
  },
  pickerTab: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#F2F2F7",
    borderWidth: 1,
    borderColor: "transparent",
  },
  pickerTabActive: { backgroundColor: "#E4F2FF", borderColor: "#007AFF" },
  pickerText: { fontSize: 12, color: "#3A3A3C", fontWeight: "500" },
  pickerTextActive: { color: "#007AFF", fontWeight: "600" },
  submitButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginTop: 16,
  },
  submitButtonText: { color: "#FFFFFF", fontWeight: "600", fontSize: 15 },
  webhookCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    borderLeftWidth: 4,
    borderLeftColor: "#007AFF",
  },
  whTitle: { fontSize: 14, fontWeight: "700", color: "#1C1C1E" },
  whUrl: { fontSize: 12, color: "#48484A", marginTop: 2 },
  whId: { fontSize: 10, color: "#8E8E93", marginTop: 2 },
  deleteButton: {
    backgroundColor: "#FF3B30",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  deleteButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  emptyText: {
    color: "#8E8E93",
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 8,
  },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
});
