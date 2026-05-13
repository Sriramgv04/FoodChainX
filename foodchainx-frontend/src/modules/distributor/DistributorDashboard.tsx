import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner } from 'react-bootstrap';
import { motion } from 'framer-motion';
import styles from './DistributorDashboard.module.css';
import CustomNavbar from '../../components/layouts/customnavbar/CustomNavbar';
import DistributorSidebar from '../../components/layouts/distributorsidebar/DistributorSidebar';
import { Footer } from '../../components/common/footer';
import StatCard from '../../components/common/statcard/StatCard';
import Button from '../../components/common/button/Button';
import { distributorService, type WarehouseResponse } from '../../api/distributorService';
import { useNavigate } from 'react-router-dom';

const DistributorDashboard: React.FC = () => {
  const [warehouses, setWarehouses] = useState<WarehouseResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        setIsLoading(true);
        const data = await distributorService.getWarehouses();
        setWarehouses(data || []);
      } catch (error) {
        console.error('Failed to fetch warehouses:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchWarehouses();
  }, []);

  const totalWarehouses = warehouses.length;
  const availableCount = warehouses.filter(w => w.status === 'AVAILABLE').length;
  const fullCount = warehouses.filter(w => w.status === 'FULL').length;
  const maintenanceCount = warehouses.filter(w => w.status === 'MAINTENANCE').length;

  const getStatusPillStyle = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return { background: '#f0fff4', color: '#276749', border: '1px solid #c6f6d5' };
      case 'FULL':
        return { background: '#fff5f5', color: '#9b2c2c', border: '1px solid #fed7d7' };
      case 'MAINTENANCE':
        return { background: '#fffbeb', color: '#92400e', border: '1px solid #fde68a' };
      default:
        return { background: '#f7fafc', color: '#4a5568', border: '1px solid #e2e8f0' };
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 flex-column gap-3">
        <Spinner animation="border" variant="success" />
        <span className="text-muted fw-bold">Loading Distributor Data...</span>
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <CustomNavbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="d-flex flex-grow-1">
        <DistributorSidebar isCollapsed={!isSidebarOpen} />

        <motion.div
          className={`${styles.dashboardWrapper} w-100 ${!isSidebarOpen ? styles.expanded : ''}`}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <Container fluid className="py-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold m-0 text-dark">Distributor Dashboard</h2>
                <p className="text-muted mb-0 mt-1">Logistics overview for your supply chain</p>
              </div>
              <button
                onClick={() => globalThis.location.reload()}
                title="Refresh Data"
                style={{ background: 'none', border: '1.5px solid #6aab7a', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#6aab7a' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 4 23 10 17 10" />
                  <polyline points="1 20 1 14 7 14" />
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                </svg>
              </button>
            </div>

            {/* Stat Cards */}
            <Row className="mb-4">
              <Col md={3}><StatCard title="Total Warehouses" value={totalWarehouses.toString()} icon="bi-building" variant="sage" /></Col>
              <Col md={3}><StatCard title="Available" value={availableCount.toString()} icon="bi-check-circle" variant="info" /></Col>
              <Col md={3}><StatCard title="Full" value={fullCount.toString()} icon="bi-x-circle" variant="danger" /></Col>
              <Col md={3}><StatCard title="Maintenance" value={maintenanceCount.toString()} icon="bi-wrench" variant="warning" /></Col>
            </Row>

            {/* Quick Actions */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionTitle}>
                <i className="bi bi-lightning-charge text-sage"></i> Quick Actions
              </div>
              <Row className="g-3">
                <Col md={4}>
                  <div className={styles.actionCard} onClick={() => navigate('/distributor/shipments')}>
                    <div className={styles.actionIcon}>
                      <i className="bi bi-send-fill"></i>
                    </div>
                    <h6 className="fw-bold mb-1">Shipments</h6>
                    <small className="text-muted">Manage and track shipments</small>
                  </div>
                </Col>
                <Col md={4}>
                  <div className={styles.actionCard} onClick={() => navigate('/distributor/warehouses')}>
                    <div className={styles.actionIcon}>
                      <i className="bi bi-building"></i>
                    </div>
                    <h6 className="fw-bold mb-1">Warehouses</h6>
                    <small className="text-muted">View and register warehouses</small>
                  </div>
                </Col>
                <Col md={4}>
                  <div className={styles.actionCard} onClick={() => navigate('/distributor/deliveries')}>
                    <div className={styles.actionIcon}>
                      <i className="bi bi-box-arrow-right"></i>
                    </div>
                    <h6 className="fw-bold mb-1">Deliveries</h6>
                    <small className="text-muted">Schedule and track deliveries</small>
                  </div>
                </Col>
              </Row>
            </div>

            {/* Warehouses Snapshot Table */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionTitle}>
                <i className="bi bi-building text-sage"></i> Warehouses Snapshot
              </div>
              <table className="table align-middle border-top mt-3">
                <thead className="bg-light">
                  <tr className="text-muted small">
                    <th className="py-3">S.No</th>
                    <th>LOCATION</th>
                    <th>CAPACITY</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {warehouses.length > 0 ? warehouses.slice(0, 5).map((wh, index) => {
                    const pillStyle = getStatusPillStyle(wh.status);
                    return (
                      <tr key={wh.warehouseId}>
                        <td className="py-3 fw-bold">{index + 1}</td>
                        <td>{wh.location}</td>
                        <td>{wh.capacity}</td>
                        <td>
                          <span
                            className={styles.statusPill}
                            style={pillStyle}
                          >
                            {wh.status}
                          </span>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan={4} className="text-center py-5 text-muted">
                        No warehouses registered yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Container>
          <Footer />
          </motion.div>
        </div>
      </div>
  );
};

export default DistributorDashboard;
