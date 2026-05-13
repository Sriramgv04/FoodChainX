import React, { useState, useEffect } from "react";
import { Container, Row, Col, Spinner, Modal } from "react-bootstrap";
import styles from "./DeliveryManagement.module.css";
import { QRCodeSVG } from "qrcode.react";
import CustomNavbar from "../../../components/layouts/customnavbar/CustomNavbar";
import DistributorSidebar from "../../../components/layouts/distributorsidebar/DistributorSidebar";
import { Footer } from "../../../components/common/footer";
import StatCard from "../../../components/common/statcard/StatCard";
import GlobalModal from "../../../components/common/globalmodal/GlobalModal";
import InputField from "../../../components/common/inputfield/InputField";
import Button from "../../../components/common/button/Button";

import { distributorService } from "../../../api/distributorService";
import type {
  DeliveryResponse,
  ShipmentResponse,
} from "../../../api/distributorService";
import { useNotifications } from "../../../context/NotificationContext";
import { notificationService } from "../../../api/notificationService";
import BatchQRGenerator from "../../../components/common/BatchQRGenerator";

const shortId = (uuid: string): string => {
  const num = parseInt(uuid.replace(/-/g, "").substring(0, 8), 16);
  return `#${(num % 100000).toString().padStart(5, "0")}`;
};

const RETAILER_EMAIL_CACHE_KEY = "retailerEmailCache";

const getRetailerEmailCache = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(RETAILER_EMAIL_CACHE_KEY) || "{}");
  } catch {
    return {};
  }
};

const saveRetailerEmailToCache = (retailerId: string, email: string) => {
  const cache = getRetailerEmailCache();
  cache[retailerId] = email;
  localStorage.setItem(RETAILER_EMAIL_CACHE_KEY, JSON.stringify(cache));
};

const DeliveryManagement: React.FC = () => {
  const { addNotification, notifyUser } = useNotifications();

  const [deliveries, setDeliveries] = useState<DeliveryResponse[]>([]);
  const [shipments, setShipments] = useState<ShipmentResponse[]>([]);
  const [retailerEmails, setRetailerEmails] = useState<Record<string, string>>(
    getRetailerEmailCache,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [shipmentId, setShipmentId] = useState("");
  const [retailerEmail, setRetailerEmail] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Inside DeliveryManagement component
  const [showQrModal, setShowQrModal] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);

  const handleOpenQR = (batchId: string) => {
    setSelectedBatchId(batchId);
    setShowQrModal(true);
  };

  const distributorId = localStorage.getItem("userId") || "";

  const loadAll = async () => {
    try {
      setIsLoading(true);
      const [d, s, retailers] = await Promise.all([
        distributorService.getDeliveries().catch(() => [] as DeliveryResponse[]),
        distributorService.getShipments(distributorId || undefined).catch(() => [] as ShipmentResponse[]),
        notificationService.getUsersByRole("RETAILER").catch(() => [] as any[]),
      ]);
      setDeliveries(d);
      setShipments(
        s.filter((x) => x.status === "DELIVERED" || x.status === "IN_TRANSIT"),
      );
      // Build UUID → email map for all known retailers
      const emailMap: Record<string, string> = { ...getRetailerEmailCache() };
      retailers.forEach((u: any) => {
        const id = u.userId || u.id || u.uid;
        if (id && u.email) emailMap[id] = u.email;
      });
      localStorage.setItem(RETAILER_EMAIL_CACHE_KEY, JSON.stringify(emailMap));
      setRetailerEmails(emailMap);
    } catch (err) {
      console.error("Failed to load delivery data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const resetModal = () => {
    setShipmentId("");
    setRetailerEmail("");
    setDeliveryDate("");
    setFormError("");
  };

  const handleRecordDelivery = async () => {
    if (!shipmentId || !retailerEmail || !deliveryDate) {
      setFormError("All fields are required.");
      return;
    }

    setIsSaving(true);
    setFormError("");

    try {
      // Resolve retailer email to UUID
      let retailerId: string;
      try {
        const userLookup =
          await distributorService.lookupUserByEmail(retailerEmail);
        retailerId =
          typeof userLookup === "string"
            ? userLookup
            : userLookup.userId || userLookup;
        saveRetailerEmailToCache(retailerId, retailerEmail);
        setRetailerEmails(getRetailerEmailCache());
      } catch {
        setFormError(
          "Could not resolve retailer email. Please verify the email address.",
        );
        setIsSaving(false);
        return;
      }

      await distributorService.createDelivery({
        shipmentId,
        retailerId,
        deliveryDate,
      });

      addNotification({
        title: "Delivery Recorded",
        message: `Delivery for shipment ${shortId(shipmentId)} has been confirmed.`,
        type: "success",
      });

      notifyUser(retailerId, {
        title: "Delivery Arrived",
        message: `A delivery for shipment ${shortId(shipmentId)} has been confirmed for your store.`,
        type: "info",
      });

      setShowModal(false);
      resetModal();
      await loadAll();
    } catch (error: any) {
      const msg =
        error?.response?.data?.message || "Failed to record delivery.";
      setFormError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const totalDeliveries = deliveries.length;

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 flex-column gap-3">
        <Spinner animation="border" variant="success" />
        <span className="text-muted fw-bold">Loading Delivery Data...</span>
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <CustomNavbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="d-flex flex-grow-1">
        <DistributorSidebar isCollapsed={!isSidebarOpen} />

        <div
          className={`${styles.pageWrapper} w-100 ${!isSidebarOpen ? styles.expanded : ""}`}
        >
          <Container fluid className="py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="fw-bold m-0 text-dark">Delivery Management</h2>
              <Button
                label="Record Delivery"
                onClick={() => setShowModal(true)}
              />
            </div>

            <Row className="mb-4">
              <Col md={3}>
                <StatCard
                  title="Total Deliveries"
                  value={totalDeliveries.toString()}
                  icon="bi-box-arrow-right"
                  variant="sage"
                />
              </Col>
            </Row>

            <div className={styles.tableCard}>
              <div className={styles.sectionTitle}>
                <i className="bi bi-box-arrow-right text-sage"></i> Deliveries
              </div>

              {deliveries.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-inbox" style={{ fontSize: "2rem" }}></i>
                  <p className="mt-2">No deliveries recorded yet.</p>
                </div>
              ) : (
                <div className={styles.tableWrapper}>
                  <table className="table align-middle border-top mt-3">
                    <thead className="bg-light">
                      <tr className="text-muted small">
                        <th className="py-3">S.No</th>
                        <th>SHIPMENT</th>
                        <th>RETAILER</th>
                        <th>DATE</th>
                        <th>STATUS</th>
                        <th>QR</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deliveries.map((delivery, index) => (
                        <tr
                          key={delivery.deliveryId}
                          className={styles.tableRow}
                        >
                          <td className="py-3 fw-bold">{index + 1}</td>
                          <td>{shortId(delivery.shipmentId)}</td>
                          <td className="small">
                            {retailerEmails[delivery.retailerId] ?? "—"}
                          </td>
                          <td>{delivery.deliveryDate}</td>
                          <td>
                            <span
                              className={styles.statusPill}
                              style={{
                                backgroundColor: "#f0fff4",
                                color: "#276749",
                                border: "1px solid #c6f6d5",
                              }}
                            >
                              {delivery.status}
                            </span>
                          </td>
                          {/* FIX: Remove the loose comment or place it inside the <td> */}
                          <td>
                            <div className="d-flex justify-content-center">
                              {delivery.shipmentId ? (
                                <button
                                  className="btn btn-sm btn-outline-success border-0"
                                  onClick={() =>
                                    handleOpenQR(delivery.batchId || "")
                                  }
                                  title="View Production Label"
                                >
                                  <i
                                    className="bi bi-qr-code"
                                    style={{ fontSize: "1.2rem" }}
                                  />
                                </button>
                              ) : (
                                <span className="text-muted small">N/A</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Container>
          <Footer />
        </div>
      </div>

      <GlobalModal
        show={showModal}
        onClose={() => {
          setShowModal(false);
          resetModal();
        }}
        title="Record Delivery"
        onSave={handleRecordDelivery}
        saveLabel="Record Delivery"
        isLoading={isSaving}
      >
        {formError && (
          <div className="alert alert-danger py-2 small">{formError}</div>
        )}

        <div className="mb-3">
          <label className="small fw-bold text-muted mb-1 d-block">
            Shipment
          </label>
          <select
            className="form-select"
            value={shipmentId}
            onChange={(e) => setShipmentId(e.target.value)}
          >
            <option value="">-- Select a shipment --</option>
            {shipments.map((s) => (
              <option key={s.shipmentId} value={s.shipmentId}>
                {shortId(s.shipmentId)} — {s.status} — arr {s.arrivalDate}
              </option>
            ))}
          </select>
          {shipments.length === 0 && (
            <div className="text-muted small mt-1">
              No shipments available for this distributor.
            </div>
          )}
        </div>

        <InputField
          label="Retailer Email"
          type="email"
          placeholder="e.g. retailer@example.com"
          value={retailerEmail}
          onChange={(e) => setRetailerEmail(e.target.value)}
          required
        />
        <InputField
          label="Delivery Date"
          type="date"
          value={deliveryDate}
          onChange={(e) => setDeliveryDate(e.target.value)}
          required
        />
      </GlobalModal>

      <Modal
        show={showQrModal}
        onHide={() => setShowQrModal(false)}
        centered
        size="sm"
      >
        <Modal.Header closeButton className="border-0 px-4 pt-4">
          <Modal.Title className="fw-bold">Production Label</Modal.Title>
        </Modal.Header>
        <Modal.Body className="px-4 pb-4">
          {selectedBatchId ? (
            <BatchQRGenerator batchId={selectedBatchId} />
          ) : (
            <div className="text-center py-3">
              <Spinner animation="border" variant="success" size="sm" />
            </div>
          )}
          <p className="text-center text-muted x-small mt-3">
            Print this label and attach it to the batch crate for logistics
            tracking.
          </p>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default DeliveryManagement;
