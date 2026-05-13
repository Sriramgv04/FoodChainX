import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner, Dropdown } from 'react-bootstrap';
import styles from './ShipmentManagement.module.css';

import CustomNavbar from '../../../components/layouts/customnavbar/CustomNavbar';
import DistributorSidebar from '../../../components/layouts/distributorsidebar/DistributorSidebar';
import { Footer } from '../../../components/common/footer';
import StatCard from '../../../components/common/statcard/StatCard';
import GlobalModal from '../../../components/common/globalmodal/GlobalModal';
import InputField from '../../../components/common/inputfield/InputField';
import Button from '../../../components/common/button/Button';

import { distributorService } from '../../../api/distributorService';
import type { ShipmentResponse, ShipmentStatus, AvailableBatch, WarehouseResponse } from '../../../api/distributorService';
import { useNotifications } from '../../../context/NotificationContext';

const shortId = (uuid: string): string => {
  const num = parseInt(uuid.replace(/-/g, '').substring(0, 8), 16);
  return `#${(num % 100000).toString().padStart(5, '0')}`;
};

const STATUS_PILL_COLORS: Record<ShipmentStatus, { bg: string; color: string; border: string }> = {
  IN_TRANSIT: { bg: '#ebf8ff', color: '#2b6cb0', border: '#bee3f8' },
  DELIVERED: { bg: '#f0fff4', color: '#276749', border: '#c6f6d5' },
  CANCELLED: { bg: '#fff5f5', color: '#9b2c2c', border: '#fed7d7' },
  DELAYED: { bg: '#fffff0', color: '#975a16', border: '#fefcbf' },
};

const ShipmentManagement: React.FC = () => {
  const { addNotification } = useNotifications();

  // Session-tracked data (no GET endpoint for shipments)
  const [sessionShipments, setSessionShipments] = useState<ShipmentResponse[]>([]);
  const [batchNames, setBatchNames] = useState<Record<string, string>>({});
  const [availableBatches, setAvailableBatches] = useState<AvailableBatch[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [arrivalDate, setArrivalDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const distributorId = localStorage.getItem('userId') || '';

  useEffect(() => {
    const load = async () => {
      try {
        const [batches, shipments, whs] = await Promise.all([
          distributorService.getAvailableBatches(),
          distributorService.getShipments(distributorId || undefined).catch(() => [] as ShipmentResponse[]),
          distributorService.getWarehouses().catch(() => [] as WarehouseResponse[]),
        ]);

        const nameMap: Record<string, string> = {};
        batches.forEach((b) => { nameMap[b.batchId] = b.cropType; });
        setBatchNames(nameMap);

        // Filter out batches that are already used in an existing shipment
        const usedBatchIds = new Set(shipments.map(s => s.batchId));
        setAvailableBatches(batches.filter(b => !usedBatchIds.has(b.batchId)));

        setSessionShipments(shipments);
        setWarehouses(whs);
      } catch (err) {
        console.error('Failed to load shipment data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [distributorId]);

  const resetModal = () => {
    setSelectedBatchId('');
    setSelectedWarehouseId('');
    setDepartureDate('');
    setArrivalDate('');
    setFormError('');
  };

  const handleCreateShipment = async () => {
    if (!selectedBatchId || !selectedWarehouseId || !departureDate || !arrivalDate) {
      setFormError('All fields are required.');
      return;
    }

    setIsSaving(true);
    setFormError('');

    try {
      const response = await distributorService.createShipment({
        batchId: selectedBatchId,
        distributorId,
        warehouseId: selectedWarehouseId,
        departureDate,
        arrivalDate,
      });

      // Capture the crop name for this batch so the table row renders a product label.
      const batchMeta = availableBatches.find(b => b.batchId === response.batchId);
      if (batchMeta) {
        setBatchNames(prev => ({ ...prev, [response.batchId]: batchMeta.cropType }));
      }
      setSessionShipments(prev => [response, ...prev]);
      setAvailableBatches(prev => prev.filter(b => b.batchId !== selectedBatchId));

      addNotification({
        title: 'Shipment Created',
        message: `Shipment ${shortId(response.shipmentId)} has been registered on the ledger.`,
        type: 'success',
      });

      setShowModal(false);
      resetModal();
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Failed to create shipment.';
      setFormError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (shipmentId: string, newStatus: ShipmentStatus) => {
    try {
      const updated = await distributorService.updateShipmentStatus(shipmentId, { status: newStatus });
      setSessionShipments(prev =>
        prev.map(s => (s.shipmentId === shipmentId ? updated : s))
      );
      addNotification({
        title: 'Status Updated',
        message: `Shipment ${shortId(shipmentId)} is now ${newStatus}.`,
        type: 'info',
      });
    } catch (error) {
      console.error('Error updating shipment status:', error);
    }
  };

  // Stats
  const totalShipments = sessionShipments.length;
  const inTransit = sessionShipments.filter(s => s.status === 'IN_TRANSIT').length;
  const delivered = sessionShipments.filter(s => s.status === 'DELIVERED').length;
  const delayed = sessionShipments.filter(s => s.status === 'DELAYED').length;

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 flex-column gap-3">
        <Spinner animation="border" variant="success" />
        <span className="text-muted fw-bold">Loading Shipment Data...</span>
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
              <h2 className="fw-bold m-0 text-dark">Shipment Management</h2>
              <Button label="Create Shipment" onClick={() => setShowModal(true)} />
            </div>

            {/* Stats */}
            <Row className="mb-4">
              <Col md={3}>
                <StatCard title="Total Shipments" value={totalShipments.toString()} icon="bi-send" variant="sage" />
              </Col>
              <Col md={3}>
                <StatCard title="In Transit" value={inTransit.toString()} icon="bi-truck" variant="info" />
              </Col>
              <Col md={3}>
                <StatCard title="Delivered" value={delivered.toString()} icon="bi-check-circle" variant="sage" />
              </Col>
              <Col md={3}>
                <StatCard title="Delayed" value={delayed.toString()} icon="bi-exclamation-triangle" variant="warning" />
              </Col>
            </Row>

            {/* Session Shipments Table */}
            <div className={styles.tableCard}>
              <div className={styles.sectionTitle}>
                <i className="bi bi-send-fill text-sage"></i> Session Shipments
              </div>

              {sessionShipments.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-inbox" style={{ fontSize: '2rem' }}></i>
                  <p className="mt-2">No shipments created yet in this session.</p>
                </div>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className="table align-middle border-top mt-3">
                    <thead className="bg-light">
                      <tr className="text-muted small">
                        <th className="py-3">S.No</th>
                        <th>PRODUCT</th>
                        <th>STATUS</th>
                        <th>DEPARTURE</th>
                        <th>ARRIVAL</th>
                        <th className="text-end">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessionShipments.map((shipment, index) => {
                        const pill = STATUS_PILL_COLORS[shipment.status];
                        return (
                          <tr key={shipment.shipmentId} className={styles.tableRow}>
                            <td className="py-3 fw-bold">{index + 1}</td>
                            <td>{batchNames[shipment.batchId] || 'Loading...'}</td>
                            <td>
                              <span
                                className={styles.statusPill}
                                style={{
                                  backgroundColor: pill.bg,
                                  color: pill.color,
                                  border: `1px solid ${pill.border}`,
                                }}
                              >
                                {shipment.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td>{shipment.departureDate}</td>
                            <td>{shipment.arrivalDate}</td>
                            <td className="text-end">
                              <Dropdown onSelect={(k) => handleStatusChange(shipment.shipmentId, k as ShipmentStatus)}>
                                <Dropdown.Toggle variant="light" size="sm" className="border">
                                  Update
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                  <Dropdown.Item eventKey="IN_TRANSIT">In Transit</Dropdown.Item>
                                  <Dropdown.Item eventKey="DELIVERED">Delivered</Dropdown.Item>
                                  <Dropdown.Item eventKey="DELAYED">Delayed</Dropdown.Item>
                                  <Dropdown.Item eventKey="CANCELLED">Cancelled</Dropdown.Item>
                                </Dropdown.Menu>
                              </Dropdown>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Container>
          <Footer />
        </div>
      </div>

      {/* Create Shipment Modal */}
      <GlobalModal
        show={showModal}
        onClose={() => {
          setShowModal(false);
          resetModal();
        }}
        title="Create Shipment"
        onSave={handleCreateShipment}
        saveLabel="Create Shipment"
        isLoading={isSaving}
      >
        {formError && (
          <div className="alert alert-danger py-2 small">{formError}</div>
        )}
        <div className="mb-3">
          <label className="small fw-bold text-muted mb-1 d-block">Select Batch (Quality Passed)</label>
          <select
            className="form-select"
            value={selectedBatchId}
            onChange={(e) => setSelectedBatchId(e.target.value)}
          >
            <option value="">-- Select a batch --</option>
            {availableBatches.map((b) => (
              <option key={b.batchId} value={b.batchId}>
                {b.cropType} — {b.quantity} units — {b.farmName}
              </option>
            ))}
          </select>
          {availableBatches.length === 0 && (
            <div className="text-muted small mt-1">No PASSED batches available. Ensure farm-production-service is running.</div>
          )}
        </div>
        <div className="mb-3">
          <label className="small fw-bold text-muted mb-1 d-block">Destination Warehouse</label>
          <select
            className="form-select"
            value={selectedWarehouseId}
            onChange={(e) => setSelectedWarehouseId(e.target.value)}
          >
            <option value="">-- Select a warehouse --</option>
            {warehouses.map((w) => {
              const used = Math.round(w.currentStockLevel ?? 0);
              const free = w.capacity - used;
              return (
                <option key={w.warehouseId} value={w.warehouseId} disabled={w.status === 'FULL' || free <= 0}>
                  {w.location} — {used}/{w.capacity} ({w.status}) — free: {free}
                </option>
              );
            })}
          </select>
          {warehouses.length === 0 && (
            <div className="text-muted small mt-1">No warehouses registered. Register one first.</div>
          )}
        </div>
        <InputField
          label="Departure Date"
          type="date"
          value={departureDate}
          onChange={(e) => setDepartureDate(e.target.value)}
          required
        />
        <InputField
          label="Arrival Date"
          type="date"
          value={arrivalDate}
          onChange={(e) => setArrivalDate(e.target.value)}
          required
        />
      </GlobalModal>
    </div>
  );
};

export default ShipmentManagement;
