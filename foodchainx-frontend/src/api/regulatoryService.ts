import apiClient from "./axiosInstance";

export const ComplianceResult = {
  PASSED: "PASSED",
  FAILED: "FAILED",
} as const;
export type ComplianceResult =
  (typeof ComplianceResult)[keyof typeof ComplianceResult];

export const ComplianceType = {
  FARMER: "FARMER",
  DISTRIBUTOR: "DISTRIBUTOR",
} as const;
export type ComplianceType =
  (typeof ComplianceType)[keyof typeof ComplianceType];

export interface FinalizeAuditPayload {
  entityId: string;
  type: ComplianceType;
  result: ComplianceResult;
  notes: string;
  metadata?: {
    inspector: string;
    severity: string;
    comments: string;
  };
}

const regulatoryService = {
  // --- Dashboard Data Fetching ---
  getApprovals: async () => {
    const response = await apiClient.get("/api/farm/my-farms");
    return response.data.map((f: any) => ({
      id: f.farmId,
      farmName: f.name,
      location: f.location,
      status: f.certificationStatus,
      farmerId: f.farmerId,
    }));
  },

  getQualityReviews: async () => {
    // Fetch all production batches with qualityStatus=PENDING from the farm service.
    // These are batches created by farmers that are awaiting regulator inspection.
    const response = await apiClient.get("/api/farm/production/pending");

    return response.data.map((batch: any) => ({
      id: batch.batchId,
      cropType: batch.cropType,
      quantity: batch.quantity,
      harvestDate: batch.harvestDate,
      farmName: `${batch.cropType} — ${batch.quantity ?? "?"}kg`,
      farmId: batch.farmId,
      quality: "PENDING",
      status: batch.qualityStatus,
    }));
  },

  /** GET /api/farm/internal/{farmId} — fetch a single farm by ID (includes farmerId) */
  getFarmById: async (farmId: string): Promise<any> => {
    const response = await apiClient.get(`/api/farm/internal/${farmId}`);
    return response.data;
  },

  getReports: async () => {
    return [
      {
        id: "1",
        name: "Monthly Compliance Summary",
        icon: "bi-file-earmark-bar-graph",
      },
      { id: "2", name: "Farm Inspection Logs", icon: "bi-journal-text" },
    ];
  },

  getAlerts: async () => {
    return [];
  },

  // Helper to get UUID from email when storage is incomplete
  getUserIdByEmail: async (email: string) => {
    const response = await apiClient.get<string>(
      `/api/internal/users/id/${email}`,
    );
    return response.data; // Returns the UUID string
  },

  // Add inspectorId as a parameter here
  updateQualityStatus: (id: string, action: string, inspectorId: string) =>
    apiClient.post("/api/farm/quality-checks/inspect", {
      batchId: id,
      status: action,
      inspectorId: inspectorId, // This MUST be present to fix the SQL error
      findings: `Batch ${action} by Regulator`, // Satisfy any other NOT NULL constraints
    }),

  // --- Audit Flow ---
  createAudit: async (scope: string, inspectorId?: string) => {
    let finalId = inspectorId;

    if (!finalId) {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const userObj = JSON.parse(storedUser);
        finalId = userObj.userId || userObj.uid || userObj.id;
      }
    }

    // Final fallback to avoid backend NOT NULL constraint violations
    const idToSubmit = finalId || "00000000-0000-0000-0000-000000000000";

    return apiClient.post("/api/compliance/audits", {
      scope: scope,
      regulatorId: idToSubmit,
      findings: "AUDIT_STARTED", // Prevents the 409 'findings cannot be null' error
      date: new Date().toISOString().split("T")[0],
      status: "OPEN",
    });
  },

  getRegulatorIdByEmail: (email: string) =>
    apiClient.get(`/api/internal/users/id/${email}`),

  finalizeAudit: (auditId: string, payload: FinalizeAuditPayload) =>
    apiClient.put(`/api/compliance/audits/${auditId}/finalize`, payload),

  // Fetch batches for a specific farm (Regulator View)
  getBatchesByFarm: async (farmId: string) => {
    const response = await apiClient.get(`/api/farm/production/farm/${farmId}`);
    return response.data; // Array of BatchResponseDto
  },

  // Inspection call (matches your QualityController POST /inspect)
  inspectBatch: (
    batchId: string,
    status: "PASSED" | "REJECTED",
    notes: string,
  ) => {
    const storedUser = localStorage.getItem("user");
    const userObj = storedUser ? JSON.parse(storedUser) : {};
    const inspectorId = userObj.userId || userObj.uid;
    return apiClient.post("/api/farm/quality-checks/inspect", {
      batchId,
      status,
      inspectorId,
      findings: notes,
    });
  },
};

export default regulatoryService;
