import apiClient from "./apiClient";

/**
 * Matches com.cts.foodchainx.enums.InventoryStatus
 */
export type InventoryStatus = "AVAILABLE" | "LOW_STOCK" | "OUT_OF_STOCK";

/**
 * Matches com.cts.foodchainx.inventory_sale.model.Inventory entity
 */
export interface Inventory {
  inventoryId: string; // UUID
  batchId: string; // UUID — references farm-production-service batch
  retailerId: string; // UUID — the retailer who owns this stock
  quantity: number; // Long
  status: InventoryStatus;
  createdDate: string; // LocalDateTime as ISO string
}

/**
 * Matches com.cts.foodchainx.inventory_sale.model.Sale entity
 */
export interface Sale {
  saleId: string; // UUID
  inventoryId: string; // UUID — which inventory item was sold
  consumerId: string; // UUID — the consumer who purchased
  quantity: number; // Long
  price: number; // Double
  saleDate: string; // LocalDateTime as ISO string
}

/**
 * Matches com.cts.foodchainx.dto.sale.SaleRequestDTO
 */
export interface SaleRequestDTO {
  inventoryId: string; // UUID
  consumerId: string; // UUID
  quantity: number; // Long
  price: number; // Double
}

/**
 * Gateway routes (application.yml):
 *   /api/inventory/** → INVENTORY-SALE-SERVICE
 *   /api/sale/**      → INVENTORY-SALE-SERVICE
 *
 * apiClient baseURL = "http://localhost:8080/api"
 * So apiClient.get('/inventory') → GET http://localhost:8080/api/inventory
 */
export const retailerService = {
  // --- Inventory ---

  /** GET /api/inventory — fetch all inventory records */
  getAllInventory: (): Promise<Inventory[]> =>
    apiClient.get<Inventory[]>("/inventory").then((r) => r.data),

  /** GET /api/inventory/{id} — fetch single inventory by UUID */
  getInventoryById: (id: string): Promise<Inventory> =>
    apiClient.get<Inventory>(`/inventory/${id}`).then((r) => r.data),

  /** GET /api/inventory/retailer/{retailerId} — fetch inventory belonging to a retailer */
  getInventoryByRetailer: (retailerId: string): Promise<Inventory[]> =>
    apiClient
      .get<Inventory[]>(`/inventory/retailer/${retailerId}`)
      .then((r) => r.data),

  // --- Batch Details (Farm Production Service via Gateway) ---

  /**
   * GET /api/farm/production/{batchId}/details → BatchDetailResponseDto
   * Gateway routes /api/farm/** → FARM-PRODUCTION-SERVICE
   */
  getBatchDetails: (
    batchId: string,
  ): Promise<{
    batchId: string;
    cropType: string;
    trackingAlias: string;
    quantity: number;
    qualityStatus: string;
    farmName: string;
    farmLocation: string;
  }> =>
    apiClient.get(`/farm/production/${batchId}/details`).then((r) => r.data),

  // --- Consumer Lookup (IAM Service via Gateway) ---

  /**
   * GET /api/internal/users/id/{email} → returns consumer UUID
   * Gateway routes /api/internal/users/** → IAM-SERVICE
   */
  lookupConsumerByEmail: (email: string): Promise<string> =>
    apiClient.get<string>(`/internal/users/id/${email}`).then((r) => r.data),

  // --- Sales ---

  /** GET /api/sale — fetch all sale records (admin/regulator only) */
  getAllSales: (): Promise<Sale[]> =>
    apiClient.get<Sale[]>("/sale").then((r) => r.data),

  /** GET /api/sale/retailer/{retailerId} — fetch sales scoped to a retailer */
  getSalesByRetailer: (retailerId: string): Promise<Sale[]> =>
    apiClient.get<Sale[]>(`/sale/retailer/${retailerId}`).then((r) => r.data),

  /** GET /api/sale/inventory/{inventoryId} — fetch sales for a specific inventory item */
  getSalesByInventory: (inventoryId: string): Promise<Sale[]> =>
    apiClient.get<Sale[]>(`/sale/inventory/${inventoryId}`).then((r) => r.data),

  /**
   * POST /api/sale — record a consumer purchase and deduct stock
   * Body: { inventoryId, consumerId, quantity, price }
   */
  recordSale: (payload: SaleRequestDTO): Promise<Sale> =>
    apiClient.post<Sale>("/sale", payload).then((r) => r.data),
};
