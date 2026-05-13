// src/types/index.ts

export interface LoginRequest {
  email: string;
  password: string;
}

// Added: Essential for the Registration module logic [cite: 32, 33]
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  // Roles mapped directly to project actors 
  role: "FARMER" | "DISTRIBUTOR" | "RETAILER" | "REGULATOR" | "CONSUMER" | "ADMIN";
}

export interface TokenResponse {
  accessToken: string; // Matched to Spring Boot DTO
  tokenType: string; // Matched to Spring Boot DTO
  expiresInSeconds: number; // Matched to Spring Boot DTO
  role: string; // Ensure your backend sends this for RBAC [cite: 30]
}

export interface User {
  userId: string;
  name: string;
  role:
    | "ADMIN"
    | "FARMER"
    | "REGULATOR"
    | "DISTRIBUTOR"
    | "RETAILER"
    | "CONSUMER";
  email: string;
  status: string;
}


