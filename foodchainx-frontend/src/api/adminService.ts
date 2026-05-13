import api from "./axiosInstance";

export interface AuditLogResponse {
  auditId: string;
  userId: string;
  userEmail: string;
  action: string;
  resource: string;
  timestamp: string;
}

export interface ReportResponseDto {
  reportId: string;
  scope: "FARM" | "DISTRIBUTOR" | "RETAILER";
  metrics: Record<string, any>;
  generatedDate: string;
  generatedBy: string; // Add this
  role: string;
}
export interface ServiceStatus {
  serviceName: string;
  status: "UP" | "DOWN" | "STARTING";
  instances: number;
  port: number;
}

export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export const adminService = {
  // Matches @GetMapping("/audit-logs") in AdminController
  getAuditLogs: async () =>
    (await api.get<AuditLogResponse[]>("/api/admin/audit-logs")).data,

  getReports: async () =>
    (await api.get<ReportResponseDto[]>("/api/admin/reports")).data,

  // Matches @GetMapping("/users") in AdminController
  getAllUsers: async () => (await api.get("/api/admin/users")).data,

  //Fetch service health from the Gateway/Eureka
  getServiceHealth: async () =>
    (await api.get<ServiceStatus[]>("/api/admin/health")).data,

  // Matches @PatchMapping("/users/{userId}/status") in AdminController
  updateUserStatus: async (userId: string, status: UserStatus) =>
    await api.patch(`/api/admin/users/${userId}/status`, { status }),
};
