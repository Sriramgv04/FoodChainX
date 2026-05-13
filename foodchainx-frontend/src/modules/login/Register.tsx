import React, { useState } from "react";
import { Form } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import InputField from "../../components/common/inputfield/InputField";
import Button from "../../components/common/button/Button";
import RegistrationToast from "../../components/common/toast/RegistrationToast"; // NEW IMPORT
import { authService } from "../../api/authService";
import { type RegisterRequest } from "../../types";
import styles from "./Register.module.css"; 
import { useNotifications } from "../../context/NotificationContext"; 

export const Register = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotifications(); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); 
  const [showToast, setShowToast] = useState(false); // NEW STATE FOR CUSTOM POPUP
  
  const [formData, setFormData] = useState<RegisterRequest>({
    name: "", email: "", password: "", phone: "", role: "CONSUMER",
  });

  const handleChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(""); 
    
    try {
      // 1. Call the IAM microservice [cite: 50]
      await authService.register(formData);
      
      // 2. Add to the Bell Notification Center for history
      addNotification({
        title: "Registration Successful",
        message: `Account created for ${formData.name}.`,
        type: "success"
      });

      // 3. TRIGGER CUSTOM TOAST
      // This replaces window.alert() and handles the 5s countdown internally
      setShowToast(true);
      
    } catch (err: any) {
      // Handle the client errors documented in your logs [cite: 434]
      const errorMessage = err.response?.data?.message || "Registration failed. Please try again.";
      
      addNotification({
        title: "Registration Error",
        message: errorMessage,
        type: "error"
      });
      
      setError(errorMessage);
      setLoading(false); // Reset loading only on error so button stays disabled during toast
    }
  };

  return (
    <div className={styles.pageWrapper}>
      {/* RENDER CUSTOM TOAST ON SUCCESS */}
      {showToast && (
        <RegistrationToast onComplete={() => navigate("/login")} />
      )}

      <div className={styles.registerCard}>
        <div className={styles.header}>
          <div className={styles.iconCircle}>
            <i className="bi bi-person-plus-fill"></i>
          </div>
          <h2 className={styles.title}>Create Account</h2>
          <p className="text-muted small mb-0">Join the FoodChainX Network</p>
        </div>

        {error && <div className="alert alert-danger py-2 small border-0 mb-3">{error}</div>}

        <Form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <InputField label="Full Name" name="name" placeholder="John Doe" value={formData.name} onChange={handleChange} required />
            <InputField label="Email Address" name="email" type="email" placeholder="name@example.com" value={formData.email} onChange={handleChange} required />
            <InputField label="Phone Number" name="phone" placeholder="1234567890" value={formData.phone} onChange={handleChange} required />
            
            <Form.Group>
              <Form.Label className="small fw-bold text-dark mb-1">System Role</Form.Label>
              <Form.Select 
                name="role" 
                value={formData.role} 
                onChange={handleChange} 
                className={styles.roleSelect}
              >
                {/* These match the Role enum in your IAM service [cite: 400] */}
                <option value="ADMIN">Admin</option>
                <option value="FARMER">Farmer</option>
                <option value="DISTRIBUTOR">Distributor</option>
                <option value="RETAILER">Retailer</option>
                <option value="REGULATOR">Regulator</option>
                <option value="CONSUMER">Consumer</option>
              </Form.Select>
            </Form.Group>

            <div className={styles.fullWidth}>
              <InputField label="Password" name="password" type="password" placeholder="Min. 8 characters" value={formData.password} onChange={handleChange} required />
            </div>
          </div>

          <Button 
            label={showToast ? "Redirecting..." : "Register Now"} 
            type="submit" 
            className="w-100 py-2 mt-3" 
            isLoading={loading || showToast} 
          />
          
          <div className={styles.registerFooter}>
            <span className="text-muted">Already have an account?</span>{" "}
            <Link to="/login" className={styles.loginLink}>Login here</Link>
          </div>
        </Form>
      </div>
    </div>
  );
};