import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Spinner, Modal, Form } from 'react-bootstrap';
import styles from './WarehouseManagement.module.css';
import CustomNavbar from '../../../components/layouts/customnavbar/CustomNavbar';
import DistributorSidebar from '../../../components/layouts/distributorsidebar/DistributorSidebar';
import { Footer } from '../../../components/common/footer';
import StatCard from '../../../components/common/statcard/StatCard';
import Button from '../../../components/common/button/Button';
import { distributorService, type WarehouseResponse, type WarehouseRequest } from '../../../api/distributorService';
import apiClient from '../../../api/apiClient';
import { useNotifications } from '../../../context/NotificationContext';

const WarehouseManagement: React.FC = () => {
  const [warehouses, setWarehouses] = useState<WarehouseResponse[]>([]);
  const [filtered, setFiltered] = useState<WarehouseResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState<number | ''>('');
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { addNotification } = useNotifications();

  const loadWarehouses = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError(null);
      const data = await distributorService.getWarehouses();
      setWarehouses(data || []);
    } catch (error) {
      console.error('Failed to load warehouses:', error);
      setLoadError('Failed to load warehouses. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWarehouses();
  }, [loadWarehouses]);

  // Filter and search logic
  useEffect(() => {
    let result = [...warehouses];

    if (statusFilter !== 'ALL') {
      result = result.filter(w => w.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        w =>
          w.location.toLowerCase().includes(query) ||
          w.warehouseId.toLowerCase().includes(query)
      );
    }

    setFiltered(result);
  }, [warehouses, statusFilter, searchQuery]);

  const totalCount = warehouses.length;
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

  const handleRegisterWarehouse = async () => {
    setFormError(null);

    if (!location.trim()) {
      setFormError('Location is required.');
      return;
    }
    if (!capacity || capacity <= 0) {
      setFormError('Capacity must be a positive number.');
      return;
    }

    let distributorId = localStorage.getItem('userId') || '';
    if (!distributorId) {
      const email = localStorage.getItem('userEmail');
      if (email) {
        try {
          const response = await apiClient.get<string>(`/internal/users/id/${email}`);
          distributorId = response.data;
          localStorage.setItem('userId', distributorId);
        } catch {
          setFormError('Distributor ID not found. Please log in again.');
          return;
        }
      } else {
        setFormError('Distributor ID not found. Please log in again.');
        return;
      }
    }

    const payload: WarehouseRequest = {
      distributorId,
      location: location.trim(),
      capacity: Number(capacity),
      status: 'AVAILABLE',
    };

    try {
      setIsSaving(true);
      await distributorService.createWarehouse(payload);
      addNotification({
        title: 'Warehouse Registered',
        message: `Warehouse at "${location.trim()}" has been registered successfully.`,
        type: 'success',
      });
      setShowModal(false);
      setLocation('');
      setCapacity('');
      setFormError(null);
      await loadWarehouses();
    } catch (error) {
      console.error('Failed to register warehouse:', error);
      setFormError('Failed to register warehouse. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 flex-column gap-3">
        <Spinner animation="border" variant="success" />
        <span className="text-muted fw-bold">Loading Warehouses...</span>
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <CustomNavbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="d-flex flex-grow-1">
        <DistributorSidebar isCollapsed={!isSidebarOpen} />

        <div className={`${styles.pageWrapper} w-100 ${!isSidebarOpen ? styles.expanded : ''}`}>
          <Container fluid className="py-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold m-0 text-dark">Warehouse Management</h2>
                <p className="text-muted mb-0 mt-1">Register and monitor your warehouses</p>
              </div>
              <div className="d-flex gap-2 align-items-center">
                <button className={styles.refreshBtn} onClick={loadWarehouses} title="Refresh">
                  <i className="bi bi-arrow-clockwise"></i>
                </button>
                <Button label="Register Warehouse" onClick={() => setShowModal(true)} />
              </div>
            </div>

            {/* Error Banner */}
            {loadError && (
              <div className={styles.errorBanner}>
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {loadError}
                <button className={styles.errorRetry} onClick={loadWarehouses}>
                  Retry
                </button>
              </div>
            )}

            {/* Stat Cards */}
            <Row className="mb-4">
              <Col md={3}><StatCard title="Total" value={totalCount.toString()} icon="bi-building" variant="sage" /></Col>
              <Col md={3}><StatCard title="Available" value={availableCount.toString()} icon="bi-check-circle" variant="info" /></Col>
              <Col md={3}><StatCard title="Full" value={fullCount.toString()} icon="bi-x-circle" variant="danger" /></Col>
              <Col md={3}><StatCard title="Maintenance" value={maintenanceCount.toString()} icon="bi-wrench" variant="warning" /></Col>
            </Row>

            {/* Filter Bar */}
            <div className={styles.filterBar}>
              <div className={styles.searchWrapper}>
                <i className="bi bi-search"></i>
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Search by location or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select
                className={styles.filterSelect}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="AVAILABLE">Available</option>
                <option value="FULL">Full</option>
                <option value="MAINTENANCE">Maintenance</option>
              </select>
            </div>

            {/* Warehouse Table */}
            <div className={styles.tableCard}>
              <div className={styles.tableWrapper}>
                <table className="table align-middle mb-0">
                  <thead className="bg-light">
                    <tr className="text-muted small">
                      <th className="py-3">S.No</th>
                      <th>LOCATION</th>
                      <th>STOCK / CAPACITY</th>
                      <th style={{ minWidth: 180 }}>UTILIZATION</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length > 0 ? filtered.map((wh, index) => {
                      const pillStyle = getStatusPillStyle(wh.status);
                      const stock = wh.currentStockLevel ?? 0;
                      const utilization = wh.utilizationPercent ?? (wh.capacity > 0 ? (stock / wh.capacity) * 100 : 0);
                      const barColor = utilization >= 90 ? '#e53e3e' : utilization >= 70 ? '#dd6b20' : '#38a169';
                      return (
                        <tr key={wh.warehouseId} className={styles.tableRow}>
                          <td className="py-3 fw-bold">{index + 1}</td>
                          <td className="fw-semibold">{wh.location}</td>
                          <td>
                            <span className="fw-semibold">{Math.round(stock)}</span>
                            <span className="text-muted"> / {wh.capacity}</span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ flex: 1, height: 8, background: '#edf2f7', borderRadius: 4, overflow: 'hidden' }}>
                                <div
                                  style={{
                                    width: `${Math.min(100, utilization)}%`,
                                    height: '100%',
                                    background: barColor,
                                    transition: 'width 0.3s ease',
                                  }}
                                />
                              </div>
                              <span className="text-muted small" style={{ minWidth: 42, textAlign: 'right' }}>
                                {utilization.toFixed(1)}%
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={styles.statusPill} style={pillStyle}>
                              {wh.status}
                            </span>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr>
                        <td colSpan={5} className="text-center py-5 text-muted">
                          {warehouses.length === 0
                            ? 'No warehouses registered yet.'
                            : 'No warehouses match your filters.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </Container>
          <Footer />
        </div>
      </div>

      {/* Register Warehouse Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold">Register Warehouse</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {formError && (
            <div className={styles.alertBanner}>
              <i className="bi bi-exclamation-circle me-2"></i>
              {formError}
            </div>
          )}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Location</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. Manila Central Hub"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Capacity</Form.Label>
              <Form.Control
                type="number"
                placeholder="e.g. 5000"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value ? Number(e.target.value) : '')}
                min={1}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button label="Cancel" variant="outline-sage" onClick={() => setShowModal(false)} />
          <Button
            label="Register"
            onClick={handleRegisterWarehouse}
            isLoading={isSaving}
            disabled={isSaving}
          />
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default WarehouseManagement;
