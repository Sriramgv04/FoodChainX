import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import styles from './RetailerDashboard.module.css';

import CustomNavbar from '../../components/layouts/customnavbar/CustomNavbar';
import RetailerSidebar from '../../components/layouts/retailersidebar/RetailerSidebar';
import { Footer } from '../../components/common/footer';
import StatCard from '../../components/common/statcard/StatCard';
import Button from '../../components/common/button/Button';

import { retailerService } from '../../api/retailerService';
import type { Inventory } from '../../api/retailerService';
import { motion } from 'framer-motion';

const statusColor = (status: string) => {
  if (status === 'AVAILABLE')   return '#48bb78';
  if (status === 'LOW_STOCK')   return '#f59e0b';
  return '#f56565';
};

const RetailerDashboard: React.FC = () => {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const fetchInventory = userId
      ? retailerService.getInventoryByRetailer(userId)
      : retailerService.getAllInventory(); // fallback for admin
    fetchInventory
      .then(setInventory)
      .catch((err) => console.error('Failed to load inventory:', err))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 flex-column gap-3">
        <Spinner animation="border" style={{ color: 'var(--fcx-sage-green)' }} />
        <span className="text-muted fw-bold">Loading Retailer Dashboard...</span>
      </div>
    );
  }

  // Compute stats from real inventory data
  const available  = inventory.filter((i) => i.status === 'AVAILABLE').length;
  const lowStock   = inventory.filter((i) => i.status === 'LOW_STOCK').length;
  const outOfStock = inventory.filter((i) => i.status === 'OUT_OF_STOCK').length;
  const recentItems = inventory.slice(0, 6);

  return (
    <div className="min-vh-100 d-flex flex-column">
      <CustomNavbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="d-flex flex-grow-1">
        <RetailerSidebar isCollapsed={!isSidebarOpen} />

        <motion.div 
          className={`${styles.dashboardWrapper} w-100 ${!isSidebarOpen ? styles.expanded : ''}`}
          initial={{ scale: 0.98, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Container fluid className="py-4">

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold m-0 text-dark">Retailer Dashboard</h2>
                <p className="text-muted small mb-0 mt-1">Inventory & sales overview for your store</p>
              </div>
              <div className="d-flex gap-2">
                <Button label="Inventory" variant="outline-sage" onClick={() => navigate('/retailer/inventory')} />
                <Button label="Record Sale" onClick={() => navigate('/retailer/sales')} />
              </div>
            </div>

            {/* Stat Cards — computed from real inventory data */}
            <Row className="mb-4 g-3">
              <Col md={3} sm={6}>
                <StatCard title="Total Batches" value={inventory.length.toString()} icon="bi-boxes" variant="sage" />
              </Col>
              <Col md={3} sm={6}>
                <StatCard title="Available" value={available.toString()} icon="bi-check-circle-fill" variant="sage" />
              </Col>
              <Col md={3} sm={6}>
                <StatCard title="Low Stock" value={lowStock.toString()} icon="bi-exclamation-triangle-fill" variant="warning" />
              </Col>
              <Col md={3} sm={6}>
                <StatCard title="Out of Stock" value={outOfStock.toString()} icon="bi-x-circle-fill" variant="danger" />
              </Col>
            </Row>

            {/* Stock Health Bars */}
            <Row className="mb-4 g-4">
              <Col lg={4}>
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <i className="bi bi-pie-chart-fill" style={{ color: 'var(--fcx-sage-green)' }}></i>
                    Stock Health
                  </div>
                  <div className={styles.stockBars}>
                    {[
                      { label: 'Available',    value: available,  color: '#48bb78' },
                      { label: 'Low Stock',    value: lowStock,   color: '#f59e0b' },
                      { label: 'Out of Stock', value: outOfStock, color: '#f56565' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className={styles.stockBarRow}>
                        <div className={styles.stockBarLabel}>
                          <span className={styles.stockDot} style={{ backgroundColor: color }}></span>
                          <span>{label}</span>
                        </div>
                        <div className={styles.stockBarTrack}>
                          <div
                            className={styles.stockBarFill}
                            style={{
                              width: inventory.length ? `${Math.round((value / inventory.length) * 100)}%` : '0%',
                              backgroundColor: color,
                            }}
                          />
                        </div>
                        <span className={styles.stockBarCount}>{value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="d-flex gap-2 mt-3">
                    <Button
                      label="Receive Batch"
                      onClick={() => navigate('/retailer/inventory')}
                      className="w-100"
                    />
                  </div>
                </div>
              </Col>

              {/* Quick Actions */}
              <Col lg={8}>
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <i className="bi bi-lightning-charge-fill" style={{ color: 'var(--fcx-sage-green)' }}></i>
                    Quick Actions
                  </div>
                  <Row className="g-3">
                    <Col md={6}>
                      <div className={styles.actionCard} onClick={() => navigate('/retailer/inventory')}>
                        <div className={styles.actionIcon} style={{ backgroundColor: 'rgba(132, 177, 121, 0.12)', color: 'var(--fcx-sage-green)' }}>
                          <i className="bi bi-boxes fs-4"></i>
                        </div>
                        <div>
                          <div className="fw-bold small">Inventory</div>
                          <div className="text-muted" style={{ fontSize: '0.78rem' }}>View & receive batch stock</div>
                        </div>
                        <i className="bi bi-arrow-right ms-auto text-muted"></i>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className={styles.actionCard} onClick={() => navigate('/retailer/sales')}>
                        <div className={styles.actionIcon} style={{ backgroundColor: 'rgba(13, 202, 240, 0.12)', color: '#0dcaf0' }}>
                          <i className="bi bi-cart-check-fill fs-4"></i>
                        </div>
                        <div>
                          <div className="fw-bold small">Record Sale</div>
                          <div className="text-muted" style={{ fontSize: '0.78rem' }}>Sell stock to a consumer</div>
                        </div>
                        <i className="bi bi-arrow-right ms-auto text-muted"></i>
                      </div>
                    </Col>
                  </Row>
                </div>
              </Col>
            </Row>

            {/* Inventory Snapshot */}
            <div className={styles.sectionCard}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className={styles.sectionTitle} style={{ marginBottom: 0 }}>
                  <i className="bi bi-table" style={{ color: 'var(--fcx-sage-green)' }}></i>
                  Inventory Snapshot
                </div>
                <Button label="View All" variant="outline-sage" className="btn-sm" onClick={() => navigate('/retailer/inventory')} />
              </div>

              {inventory.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-inbox fs-3 d-block mb-2"></i>
                  No inventory yet. Receive your first batch to get started.
                </div>
              ) : (
                <table className="table align-middle">
                  <thead>
                    <tr className="text-muted small">
                      <th className="fw-semibold">S.No</th>
                      <th className="fw-semibold">QUANTITY</th>
                      <th className="fw-semibold">STATUS</th>
                      <th className="fw-semibold">RECEIVED DATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentItems.map((item, index) => (
                      <tr key={item.inventoryId}>
                        <td className="fw-bold">{index + 1}</td>
                        <td className="fw-bold">{item.quantity}</td>
                        <td>
                          <span
                            className={styles.statusPill}
                            style={{
                              backgroundColor: `${statusColor(item.status)}18`,
                              color: statusColor(item.status),
                            }}
                          >
                            {item.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="text-muted small">
                          {new Date(item.createdDate).toLocaleDateString('en-IN', {
                            day: '2-digit', month: 'short', year: 'numeric'
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

          </Container>
          <Footer />
          </motion.div>
        </div>
      </div>
  );
};

export default RetailerDashboard;
