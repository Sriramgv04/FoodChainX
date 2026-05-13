import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Modal,
  Form,
  Spinner,
  Alert,
} from "react-bootstrap";
import styles from "./FarmerDashboard.module.css";

// Components
import CustomNavbar from "../../components/layouts/customnavbar/CustomNavbar";
import Button from "../../components/common/button/Button";
import StatCard from "../../components/common/statcard/StatCard";
import StatusBadge from "../../components/common/statusbadge/StatusBadge";

// API
import { farmerService } from "../../api/farmerService";

// Notifications
import { useNotifications } from "../../context/NotificationContext";

const FarmerDashboard: React.FC = () => {
  const { addNotification, notifyRole } = useNotifications();
  const [farms, setFarms] = useState<any[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<any | null>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [showRegModal, setShowRegModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Guards against double/triple invocation (React StrictMode or rapid clicks)
  const farmSubmittingRef = useRef(false);
  const batchSubmittingRef = useRef(false);

  const [farmFormData, setFarmFormData] = useState({
    name: "",
    location: "",
  });

  const [batchFormData, setBatchFormData] = useState({
    cropType: "",
    quantity: "",
    harvestDate: "",
  });

  // Load Farms on Mount
  useEffect(() => {
    fetchFarms();
  }, []);

  const fetchFarms = async () => {
    setLoading(true);
    try {
      // Using the service layer for consistency
      const data = await farmerService.getMyFarms();
      setFarms(data);
    } catch (err) {
      setError("Failed to load your agricultural portfolio.");
    } finally {
      setLoading(false);
    }
  };

  const handleFarmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (farmSubmittingRef.current) return;
    farmSubmittingRef.current = true;
    setSubmitting(true);
    try {
      await farmerService.registerFarm(farmFormData);
      setShowRegModal(false);
      fetchFarms();
      const registeredFarmName = farmFormData.name;
      setFarmFormData({ name: "", location: "" });
      addNotification({ type: "success", title: "Farm Registered", message: `${registeredFarmName} has been submitted for certification review.` });
      notifyRole("REGULATOR", { type: "info", title: "New Farm Awaiting Approval", message: `A new farm "${registeredFarmName}" has been registered and requires certification review.` });
    } catch (err) {
      addNotification({ type: "error", title: "Registration Failed", message: "Could not register the farm. Please try again." });
    } finally {
      setSubmitting(false);
      farmSubmittingRef.current = false;
    }
  };

  const handleBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarm || batchSubmittingRef.current) return;
    batchSubmittingRef.current = true;
    setSubmitting(true);
    try {
      await farmerService.createBatch({
        ...batchFormData,
        quantity: Number(batchFormData.quantity),
        farmId: selectedFarm.farmId,
      } as any);

      setShowBatchModal(false);
      handleViewProduction(selectedFarm);
      const submittedCropType = batchFormData.cropType;
      setBatchFormData({ cropType: "", quantity: "", harvestDate: "" });
      addNotification({ type: "success", title: "Harvest Logged", message: `${submittedCropType} batch has been recorded on the blockchain.` });
      notifyRole("REGULATOR", { type: "info", title: "New Batch Awaiting Quality Review", message: `A new ${submittedCropType} batch from ${selectedFarm.name} has been submitted for quality inspection.` });
    } catch (err) {
      addNotification({ type: "error", title: "Harvest Failed", message: "Could not log the harvest batch. Please try again." });
    } finally {
      setSubmitting(false);
      batchSubmittingRef.current = false;
    }
  };

  const handleViewProduction = async (farm: any) => {
    if (farm.certificationStatus !== "APPROVED") return;
    setSelectedFarm(farm);
    try {
      const data = await farmerService.getBatchesByFarm(farm.farmId);
      setBatches(data);
    } catch (err) {
      console.error("Error loading batches", err);
      setBatches([]);
    }
  };

  return (
    <div className={styles.wrapper}>
      <CustomNavbar />

      <Container className="py-5">
        <div className={styles.headerSection}>
          <h1 className="fw-bold display-5">Farmer Dashboard</h1>
          <p className="text-muted">
            Manage your farms and register harvest batches for the blockchain.
          </p>
          <Button
            label="+ Register New Farm"
            onClick={() => setShowRegModal(true)}
            variant="outline-sage"
          />
        </div>

        {error && (
          <Alert variant="danger" className="text-center">
            {error}
          </Alert>
        )}

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
          </div>
        ) : (
          <>
            {/* Farms Grid */}
            <Row className="g-4 mb-5">
              {farms.map((farm) => (
                <Col lg={4} md={6} key={farm.farmId}>
                  <Card
                    className={`${styles.farmCard} shadow-sm border-0 ${
                      selectedFarm?.farmId === farm.farmId
                        ? styles.farmCardActive
                        : ""
                    }`}
                    onClick={() => handleViewProduction(farm)}
                  >
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <h5 className="fw-bold m-0">{farm.name}</h5>
                        <StatusBadge status={farm.certificationStatus} />
                      </div>
                      <p className="text-muted small">
                        <i className="bi bi-geo-alt me-1"></i>
                        {farm.location}
                      </p>
                      <div className="mt-3">
                        <Button
                          label={
                            farm.certificationStatus === "APPROVED"
                              ? "Manage Batches"
                              : "Awaiting Review"
                          }
                          variant="primary"
                          disabled={farm.certificationStatus !== "APPROVED"}
                        />
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* Production Section */}
            {selectedFarm && (
              <div className="mt-4">
                <hr className="my-5" />
                <div className="d-flex justify-content-between align-items-end mb-4">
                  <div>
                    <h3 className="fw-bold mb-1">Production Activity</h3>
                    <p className="text-success m-0">{selectedFarm.name}</p>
                  </div>
                  <Button
                    label="Log New Harvest"
                    onClick={() => setShowBatchModal(true)}
                  />
                </div>

                <Row className="mb-4 g-3">
                  <Col md={4}>
                    <StatCard
                      title="Total Yield"
                      value={`${batches.reduce((acc, b) => acc + (b.quantity || 0), 0)} kg`}
                      icon="bi-box-seam"
                    />
                  </Col>
                  <Col md={4}>
                    <StatCard
                      title="Active Batches"
                      value={batches.length}
                      icon="bi-list-ul"
                    />
                  </Col>
                  <Col md={4}>
                    <StatCard
                      title="Certified"
                      value={
                        batches.filter((b) => b.qualityStatus === "PASSED")
                          .length
                      }
                      icon="bi-patch-check"
                    />
                  </Col>
                </Row>

                <Card className={styles.tableCard + " shadow-sm"}>
                  <Table hover responsive className="m-0 align-middle">
                    <thead className="bg-light">
                      <tr>
                        <th className="ps-4">Crop Type</th>
                        <th>Quantity</th>
                        <th>Harvest Date</th>
                        <th>Quality Status</th>
                        <th className="pe-4 text-end">S.No</th>
                      </tr>
                    </thead>
                    <tbody>
                      {batches.map((batch, index) => (
                        <tr key={batch.batchId || batch.productionId}>
                          <td className="ps-4 fw-bold">{batch.cropType}</td>
                          <td>{batch.quantity} kg</td>
                          <td>
                            {batch.harvestDate
                              ? new Date(batch.harvestDate).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td>
                            <StatusBadge status={batch.qualityStatus} />
                          </td>
                          <td className="pe-4 text-end text-muted small">
                            {index + 1}
                          </td>
                        </tr>
                      ))}
                      {batches.length === 0 && (
                        <tr>
                          <td
                            colSpan={5}
                            className="text-center py-4 text-muted"
                          >
                            No harvest batches recorded for this farm yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </Card>
              </div>
            )}
          </>
        )}
      </Container>

      {/* Log Batch Modal */}
      <Modal
        show={showBatchModal}
        onHide={() => setShowBatchModal(false)}
        centered
      >
        <Modal.Header closeButton className="border-0 px-4 pt-4">
          <Modal.Title className="fw-bold">Log Harvest Batch</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleBatchSubmit}>
          <Modal.Body className="px-4">
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold text-muted">
                CROP TYPE
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. Organic Wheat"
                value={batchFormData.cropType}
                onChange={(e) =>
                  setBatchFormData({
                    ...batchFormData,
                    cropType: e.target.value,
                  })
                }
                className="rounded-3 border-light bg-light"
                required
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-bold text-muted">
                    QUANTITY (KG)
                  </Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="0"
                    value={batchFormData.quantity}
                    onChange={(e) =>
                      setBatchFormData({
                        ...batchFormData,
                        quantity: e.target.value,
                      })
                    }
                    className="rounded-3 border-light bg-light"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-bold text-muted">
                    HARVEST DATE
                  </Form.Label>
                  <Form.Control
                    type="date"
                    value={batchFormData.harvestDate}
                    onChange={(e) =>
                      setBatchFormData({
                        ...batchFormData,
                        harvestDate: e.target.value,
                      })
                    }
                    className="rounded-3 border-light bg-light"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 px-4 pb-4">
            <Button
              label="Cancel"
              onClick={() => setShowBatchModal(false)}
              variant="outline-sage"
            />
            <Button
              label={submitting ? "Processing..." : "Submit Batch"}
              type="submit"
              variant="primary"
              disabled={submitting}
            />
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Register Farm Modal */}
      <Modal show={showRegModal} onHide={() => setShowRegModal(false)} centered>
        <Modal.Header closeButton className="border-0 px-4 pt-4">
          <Modal.Title className="fw-bold">Register New Farm</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleFarmSubmit}>
          <Modal.Body className="px-4">
            <p className="text-muted small mb-4">
              Please provide the official name and physical location of your
              farm for certification.
            </p>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold text-muted">
                FARM NAME
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. Green Valley Organics"
                value={farmFormData.name}
                onChange={(e) =>
                  setFarmFormData({ ...farmFormData, name: e.target.value })
                }
                className="rounded-3 border-light bg-light"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold text-muted">
                PHYSICAL LOCATION
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. Coimbatore, TN"
                value={farmFormData.location}
                onChange={(e) =>
                  setFarmFormData({ ...farmFormData, location: e.target.value })
                }
                className="rounded-3 border-light bg-light"
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0 px-4 pb-4">
            <Button
              label="Cancel"
              onClick={() => setShowRegModal(false)}
              variant="outline-sage"
            />
            <Button
              label={submitting ? "Registering..." : "Register Farm"}
              type="submit"
              variant="primary"
              disabled={submitting}
            />
          </Modal.Footer>
        </Form>
      </Modal>

      <footer className="py-4 text-center text-muted border-top mt-5">
        <small>&copy; 2026 AgriChain - Transparent Supply Chain</small>
      </footer>
    </div>
  );
};

export default FarmerDashboard;
