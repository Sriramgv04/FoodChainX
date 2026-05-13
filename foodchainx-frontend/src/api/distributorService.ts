import apiClient from "./apiClient";

// ── Types ────────────────────────────────────────────────────────────────────

export type ShipmentStatus =
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED"
  | "DELAYED";
export type WarehouseStatus = "AVAILABLE" | "FULL" | "MAINTENANCE";

export interface ShipmentResponse {
  shipmentId: string;
  batchId: string;
  trackingAlias: string; // e.g. "FCX-1234"
  distributorId: string;
  warehouseId?: string;
  status: ShipmentStatus;
  departureDate: string;
  arrivalDate: string;
}

export interface ShipmentRequest {
  batchId: string;
  distributorId: string;
  warehouseId: string;
  departureDate: string;
  arrivalDate: string;
}

export interface ShipmentStatusUpdate {
  status: ShipmentStatus;
}

export interface WarehouseResponse {
  warehouseId: string;
  location: string;
  capacity: number;
  /** How many units are currently stored. Rises on arrivals, falls on deliveries. */
  currentStockLevel?: number;
  /** Utilization as 0-100 (one decimal). Convenience field for UI. */
  utilizationPercent?: number;
  status: WarehouseStatus;
}

export interface WarehouseRequest {
  distributorId: string;
  location: string;
  capacity: number;
  status: WarehouseStatus;
}

export interface AvailableBatch {
  batchId: string;
  cropType: string;
  quantity: number;
  qualityStatus: string;
  farmName: string;
  farmLocation: string;
}

export interface DeliveryRequest {
  shipmentId: string;
  warehouseId?: string;
  retailerId: string;
  deliveryDate: string;
}

export interface DeliveryResponse {
  deliveryId: string;
  shipmentId: string;
  batchId: string;
  trackingAlias: string; // e.g. "FCX-1234"
  retailerId: string;
  deliveryDate: string;
  status: string;
}

// ── Service ──────────────────────────────────────────────────────────────────

export const distributorService = {
  // GET /api/logistics/batches/available — PASSED batches from farm service
  getAvailableBatches: async () =>
    (await apiClient.get<AvailableBatch[]>("/logistics/batches/available"))
      .data,

  // POST /api/logistics/shipments
  createShipment: async (data: ShipmentRequest) =>
    (await apiClient.post<ShipmentResponse>("/logistics/shipments", data)).data,

  // PUT /api/logistics/shipments/{id}/status
  updateShipmentStatus: async (id: string, data: ShipmentStatusUpdate) =>
    (
      await apiClient.put<ShipmentResponse>(
        `/logistics/shipments/${id}/status`,
        data,
      )
    ).data,

  // POST /api/logistics/warehouses
  createWarehouse: async (data: WarehouseRequest) =>
    (await apiClient.post<WarehouseResponse>("/logistics/warehouses", data))
      .data,

  // GET /api/logistics/warehouses
  getWarehouses: async () =>
    (await apiClient.get<WarehouseResponse[]>("/logistics/warehouses")).data,

  // POST /api/logistics/deliveries
  createDelivery: async (data: DeliveryRequest) =>
    (await apiClient.post<string>("/logistics/deliveries", data)).data,

  // GET /api/logistics/shipments?distributorId=...
  getShipments: async (distributorId?: string) =>
    (
      await apiClient.get<ShipmentResponse[]>("/logistics/shipments", {
        params: distributorId ? { distributorId } : {},
      })
    ).data,

  // GET /api/logistics/deliveries?retailerId=...
  getDeliveries: async (retailerId?: string) =>
    (
      await apiClient.get<DeliveryResponse[]>("/logistics/deliveries", {
        params: retailerId ? { retailerId } : {},
      })
    ).data,

  // GET /api/farm/production/{batchId}/details — product name lookup
  getBatchDetails: async (batchId: string) =>
    (await apiClient.get(`/farm/production/${batchId}/details`)).data,

  // GET /api/internal/users/id/{email} — retailer email lookup
  lookupUserByEmail: async (email: string) =>
    (await apiClient.get(`/internal/users/id/${email}`)).data,
};
