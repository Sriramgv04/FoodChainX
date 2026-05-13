import apiClient from "./apiClient";

/**
 * Matches com.cts.foodchainx.enums.CertificationStatus
 */
export type CertificationStatus = "PENDING" | "APPROVED" | "REJECTED";

/**
 * Matches com.cts.foodchainx.enums.QualityStatus
 */
export type QualityStatus = "PENDING" | "PASSED" | "REJECTED" | "UNDER_REVIEW";

/**
 * Matches com.cts.foodchainx.farm.model.Farm entity
 */
export interface Farm {
  farmId?: string;           // UUID
  name: string;
  location: string;
  farmerId: string;          // UUID reference
  certificationStatus: CertificationStatus;
}

/**
 * Matches com.cts.foodchainx.farm.model.ProductionBatch entity
 */
export interface ProductionBatch {
  productionId?: string;     // UUID
  farmId: string;
  cropType: string;
  quantity: number;          // Long
  harvestDate: string;       // ISO String
  qualityStatus: QualityStatus;
}

/**
 * Gateway routes (application.yml):
 * /api/farm/** → FARM-PRODUCTION-SERVICE
 *
 * apiClient baseURL = "http://localhost:8080/api"
 * So apiClient.get('/farm/my-farms') → GET http://localhost:8080/api/farm/my-farms
 */
export const farmerService = {

  // --- Farm Management ---

  /** POST /api/farm/register — register a new farm */
  registerFarm: (data: Partial<Farm>): Promise<Farm> =>
    apiClient.post<Farm>("/farm/register", data).then((r) => r.data),

  /** GET /api/farm/my-farms — fetch farms belonging to the logged-in farmer */
  getMyFarms: (): Promise<Farm[]> =>
    apiClient.get<Farm[]>("/farm/my-farms").then((r) => r.data),

  // --- Production Tracking ---

  /** * POST /api/farm/production/add — create a new harvest batch 
   * Only allowed if the associated Farm is APPROVED
   */
  createBatch: (data: Partial<ProductionBatch>): Promise<ProductionBatch> =>
    apiClient.post<ProductionBatch>("/farm/production/add", data).then((r) => r.data),

  /** * GET /api/farm/production/farm/{farmId} — fetch all batches for a specific farm
   * Used to populate the production table in the dashboard
   */
  getBatchesByFarm: (farmId: string): Promise<ProductionBatch[]> =>
    apiClient.get<ProductionBatch[]>(`/farm/production/farm/${farmId}`).then((r) => r.data),

  /** DELETE /api/farm/{farmId} — delete a farm (ownership verified by backend) */
  deleteFarm: (farmId: string): Promise<string> =>
    apiClient.delete<string>(`/farm/${farmId}`).then((r) => r.data),

  /** DELETE /api/farm/production/{batchId} — delete a batch (PASSED batches are blocked by backend) */
  deleteBatch: (batchId: string): Promise<string> =>
    apiClient.delete<string>(`/farm/production/${batchId}`).then((r) => r.data),
};