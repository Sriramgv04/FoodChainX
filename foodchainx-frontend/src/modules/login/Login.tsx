import React, { useState } from "react";
import { Form, Card, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";
import { authService } from "../../api/authService";
import Button from "../../components/common/button/Button";
import styles from "./Login.module.css";
import apiClient from "../../api/apiClient";
import LoginToast from "../../components/common/toast/LoginToast"; 
import type { UserRole } from "../../routes/ProtectedRoute";

export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false); 
  const [targetDashboard, setTargetDashboard] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await authService.login({ email, password });

      // 1. Store Core Authentication Data
      localStorage.setItem("token", data.accessToken);
      localStorage.setItem("userRole", data.role);
      localStorage.setItem("userEmail", email);

      // 2. Store User Object for Navbar
      const displayName = (data as any).name || email.split('@')[0];
      localStorage.setItem("user", JSON.stringify({
        name: displayName,
        role: data.role
      }));

      // 3. Resolve UUID
      try {
        const userId = (
          await apiClient.get<string>(`/internal/users/id/${email}`)
        ).data;
        if (userId) {
          localStorage.setItem("userId", userId);
        }
      } catch (err) {
        console.warn("Could not resolve userId during login — will retry on first use.", err);
      }

      // 4. Trigger Custom Toast
      const dashboardNames: Record<string, string> = {
        ADMIN: "Admin Dashboard",
        RETAILER: "Retailer Portal",
        DISTRIBUTOR: "Distributor Portal",
        CONSUMER: "Consumer Tracker",
        FARMER: "Farmer Dashboard",
        REGULATOR: "Regulatory Portal",
      };

      const label = dashboardNames[data.role] || "Dashboard";
      setTargetDashboard(label);
      setShowToast(true);

      // 5. UPDATED: Redirect to /home instead of direct dashboard
      setTimeout(() => {
        globalThis.location.href = "/home";
      }, 1800);

    } catch (err) {
      console.error("Login error:", err);
      setError("Invalid credentials or server error");
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      {showToast && <LoginToast dashboardName={targetDashboard} />}

      <Card className={styles.loginCard}>
        <div className="text-center">
          <div className={styles.brandIcon}>
            <i className="bi bi-shield-check"></i>
          </div>
          <h2 className={styles.title}>Welcome Back</h2>
          <p className={styles.subtitle}>Secure access to FoodChainX Portal</p>
        </div>

        {error && (
          <Alert variant="danger" className="py-2 small">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleLogin}>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold text-muted">Email Address</Form.Label>
            <Form.Control
              type="email"
              placeholder="admin@foodchainx.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label className="small fw-bold text-muted">Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Button
            label="Sign In to Dashboard"
            type="submit"
            className="w-100 py-2"
            isLoading={loading}
          />
        </Form>

        <div className={styles.registerFooter}>
          <p className="small text-muted mb-0">
            Don't have an account?{" "}
            <Link to="/register" className={styles.registerLink}>
              Register here
            </Link>
          </p>
        </div>

        <div className="text-center mt-3">
          <Link to="/" className="text-decoration-none small text-muted hover-sage">
            ← Back to Landing Page
          </Link>
        </div>
      </Card>
    </div>
  );
};