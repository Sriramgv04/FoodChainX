import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:8090/api", // Gateway Port
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Automatically attach JWT and Identity Headers to every request.
 * This ensures the Gateway and downstream Microservices recognize your role.
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    const userRole = localStorage.getItem("userRole"); // Matches your Login logic
    const userEmail = localStorage.getItem("userEmail"); // Ensure you save this on login

    if (token) {
      // 1. Standard Authorization for Gateway/Filters [cite: 206]
      config.headers.Authorization = `Bearer ${token}`;

      // 2. Identity Propagation for Microservices
      // These allow the GatewayHeaderFilter to authenticate you locally
      if (userEmail) config.headers["X-User-Email"] = userEmail;
      if (userRole) config.headers["X-User-Roles"] = `ROLE_${userRole}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default apiClient;
