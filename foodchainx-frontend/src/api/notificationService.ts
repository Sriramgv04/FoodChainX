import apiClient from "./apiClient";

/**
 * Matches reporting-notification-service Notification entity
 */
export interface BackendNotification {
  notificationId: string;
  userId: string;
  entityId: string;
  message: string;
  category: string;
  status: "READ" | "UNREAD";
  createdDate: string;
}

export interface CreateNotificationRequest {
  userId: string;
  entityId?: string | null;
  message: string;
  category: string;
}

/**
 * Gateway routes /api/notifications/** → REPORTING-NOTIFICATION-SERVICE
 */
export const notificationService = {

  /** GET /api/internal/users/by-role/{role} — returns all user objects for a given role */
  getUsersByRole: (role: string): Promise<any[]> =>
    apiClient
      .get<any[]>(`/internal/users/by-role/${role}`)
      .then((r) => r.data)
      .catch((err) => {
        console.warn(`Could not fetch users by role "${role}":`, err?.message);
        return [] as any[];
      }),

  /** GET /api/notifications/user/{userId} — fetch all notifications for the logged-in user */
  getForUser: (userId: string): Promise<BackendNotification[]> =>
    apiClient
      .get<BackendNotification[]>(`/notifications/user/${userId}`)
      .then((r) => r.data)
      .catch((err) => {
        const status = err?.response?.status;
        if (status === 503 || status === 500) {
          console.warn(`Notification backend unavailable (status=${status}), returning empty list`);
          return [] as BackendNotification[];
        }
        throw err;
      }),

  /** POST /api/notifications/send — persist a new notification to the database */
  create: (payload: CreateNotificationRequest): Promise<BackendNotification> =>
    apiClient
      .post<BackendNotification>(`/notifications/send`, payload)
      .then((r) => r.data)
      .catch((err) => {
        console.warn('Failed to persist notification to backend:', err?.message);
        throw err;
      }),

  /** PATCH /api/notifications/{notificationId}/read — mark a notification as read */
  markAsRead: (notificationId: string): Promise<void> =>
    apiClient.patch(`/notifications/${notificationId}/read`).then(() => {}),

  /** DELETE /api/notifications/{notificationId} — delete a notification */
  deleteNotification: (notificationId: string): Promise<void> =>
    apiClient.delete(`/notifications/${notificationId}`).then(() => {}),
};
