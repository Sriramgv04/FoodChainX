import React, { useState } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import CustomNavbar from "../../components/layouts/customnavbar/CustomNavbar";
import Footer from "../../components/common/footer/Footer";
import Button from "../../components/common/button/Button";
import { useNavigate } from "react-router-dom";
import styles from "./UserHome.module.css";

export const UserHome = () => {
  const navigate = useNavigate();
  const [isExiting, setIsExiting] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || '{"name":"User", "role":"GUEST"}');
  
  const roleRoutes: Record<string, string> = {
    ADMIN: "/admin/dashboard",
    FARMER: "/farmer/dashboard",
    DISTRIBUTOR: "/distributor/dashboard",
    RETAILER: "/retailer/dashboard",
    REGULATOR: "/regulator/dashboard",
    CONSUMER: "/track"
  };

  const roleColors: Record<string, string> = {
    ADMIN: "bg-danger",
    FARMER: "bg-success",
    DISTRIBUTOR: "bg-primary",
    RETAILER: "bg-warning text-dark",
    REGULATOR: "bg-secondary",
    CONSUMER: "bg-info"
  };

  const handleLaunch = () => {
    setIsExiting(true);
    setTimeout(() => {
      navigate(roleRoutes[user.role] || "/dashboard");
    }, 800);
  };

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          exit={{ scale: 2, opacity: 0, filter: "blur(20px)" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          <div className={styles.pageWrapper}>
            <CustomNavbar />
            
            <main className={styles.mainContent}>
              <Container className="py-5">
                {/* Hero Section */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-center mb-5"
                >
                  <span className={`badge ${roleColors[user.role] || 'bg-secondary'} px-3 py-2 mb-3`} style={{ borderRadius: '20px', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>
                    {user.role} Account
                  </span>
                  <h1 className="fw-bold display-3 mb-2">Welcome back, {user.name}!</h1>
                  <p className="text-muted fs-5 mb-4">You're logged in and ready to manage your supply chain operations.</p>
                  <Button 
                    label="Launch Dashboard" 
                    className={styles.launchBtn}
                    onClick={handleLaunch} 
                  />
                </motion.div>

                {/* Grid Layout */}
                <Row className="g-4">
                  <Col lg={8}>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                      <Card className={styles.contentCard}>
                        <h5 className="fw-bold mb-4"><i className="bi bi-clock-history me-2 text-sage"></i>Recent Activity</h5>
                        <div className={styles.activityItem}>
                          <p className="mb-0">Batch <b>#FCX-1001</b> was successfully updated to <b>IN_TRANSIT</b>.</p>
                          <small className="text-muted">2 hours ago</small>
                        </div>
                      </Card>
                    </motion.div>
                  </Col>
                  <Col lg={4}>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                      <Card className={styles.contentCard}>
                        <h5 className="fw-bold mb-4"><i className="bi bi-link-45deg me-2 text-sage"></i>Quick Access</h5>
                        <div className="d-grid gap-3">
                          <Button label="My Profile" variant="outline-sage" className="w-100" onClick={() => navigate("/profile")}/>
                          <Button label="Security Settings" variant="outline-sage" className="w-100" />
                        </div>
                      </Card>
                    </motion.div>
                  </Col>
                </Row>
              </Container>
            </main>

            <Footer />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};