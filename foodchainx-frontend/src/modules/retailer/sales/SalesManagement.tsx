import React, { useState, useEffect } from "react";
import { Container, Row, Col, Spinner, Modal } from "react-bootstrap";
import styles from "./SalesManagement.module.css";

import CustomNavbar from "../../../components/layouts/customnavbar/CustomNavbar";
import RetailerSidebar from "../../../components/layouts/retailersidebar/RetailerSidebar";
import { Footer } from "../../../components/common/footer";
import StatCard from "../../../components/common/statcard/StatCard";
import GlobalModal from "../../../components/common/globalmodal/GlobalModal";
import InputField from "../../../components/common/inputfield/InputField";
import Button from "../../../components/common/button/Button";
import { useNotifications } from "../../../context/NotificationContext";

import { retailerService } from "../../../api/retailerService";
import type { Inventory, Sale } from "../../../api/retailerService";
import BatchQRGenerator from "../../../components/common/BatchQRGenerator";

/**
 * SalesManagement — Point-of-Sale interface
 *
 * Workflow:
 *   1. Load inventory (GET /api/inventory) to select what to sell
 *   2. Click "Sell" on an inventory row → opens sale form
 *   3. Enter consumer email → resolved to UUID via GET /api/internal/users/id/{email}
 *   4. Enter quantity, price → POST /api/sale
 *   5. Successful sales are shown in "Sales History" table below
 */

interface SaleWithEmail extends Sale {
  consumerEmail?: string;
}

const statusColor = (status: string) => {
  if (status === "AVAILABLE")
    return { bg: "#f0fff4", color: "#276749", border: "#c6f6d5" };
  if (status === "LOW_STOCK")
    return { bg: "#fffbeb", color: "#92400e", border: "#fde68a" };
  return { bg: "#fff5f5", color: "#9b2c2c", border: "#fed7d7" };
};

/** Convert UUID hex prefix to a short numeric ID */
const shortId = (uuid: string): string => {
  const num = parseInt(uuid.replace(/-/g, "").substring(0, 8), 16);
  return `#${(num % 100000).toString().padStart(5, "0")}`;
};

const SalesManagement: React.FC = () => {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [salesHistory, setSalesHistory] = useState<SaleWithEmail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [batchNames, setBatchNames] = useState<Record<string, string>>({});

  // Sale modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedInv, setSelectedInv] = useState<Inventory | null>(null);
  const [consumerEmail, setConsumerEmail] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [showQrModal, setShowQrModal] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);

  const handleOpenQR = (batchId: string) => {
    setSelectedBatchId(batchId);
    setShowQrModal(true);
  };

  const { addNotification } = useNotifications();

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    Promise.all([
      userId
        ? retailerService.getInventoryByRetailer(userId)
        : retailerService.getAllInventory(),
      userId
        ? retailerService.getSalesByRetailer(userId)
        : retailerService.getAllSales(),
    ])
      .then(async ([inv, sales]) => {
        setInventory(inv);
        setSalesHistory(sales);

        // Fetch product names for each unique batchId
        const uniqueBatchIds = [...new Set(inv.map((i) => i.batchId))];
        const nameMap: Record<string, string> = {};
        await Promise.all(
          uniqueBatchIds.map(async (batchId) => {
            try {
              const details = await retailerService.getBatchDetails(batchId);
              nameMap[batchId] = details.cropType;
            } catch {
              nameMap[batchId] = shortId(batchId);
            }
          }),
        );
        setBatchNames(nameMap);
      })
      .catch((err) => console.error("Failed to load sales data:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const openSaleModal = (item: Inventory) => {
    setSelectedInv(item);
    setConsumerEmail("");
    setQuantity("");
    setPrice("");
    setFormError("");
    setShowModal(true);
  };

  const handleRecordSale = async () => {
    setFormError("");
    if (!consumerEmail || !consumerEmail.includes("@")) {
      setFormError("Please enter a valid consumer email.");
      return;
    }
    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) {
      setFormError("Quantity must be a positive number.");
      return;
    }
    const unitPrice = parseFloat(price);
    if (!unitPrice || unitPrice <= 0) {
      setFormError("Price must be a positive number.");
      return;
    }
    if (!selectedInv) {
      return;
    }
    if (qty > selectedInv.quantity) {
      setFormError(
        `Cannot sell ${qty} units — only ${selectedInv.quantity} available.`,
      );
      return;
    }

    setIsSaving(true);
    try {
      // Step 1: Resolve consumer email → UUID via IAM service
      let consumerId: string;
      try {
        consumerId = await retailerService.lookupConsumerByEmail(consumerEmail);
      } catch (lookupErr: any) {
        const status = lookupErr?.response?.status;
        if (status === 404) {
          setFormError(
            `No consumer found with email "${consumerEmail}". Ensure they are registered.`,
          );
        } else {
          setFormError(
            `Failed to look up consumer: ${lookupErr?.response?.data?.message || "Unknown error"}`,
          );
        }
        setIsSaving(false);
        return;
      }

      // Step 2: Record the sale with the resolved UUID
      const sale = await retailerService.recordSale({
        inventoryId: selectedInv.inventoryId,
        consumerId,
        quantity: qty,
        price: unitPrice,
      });

      // Add to sales history with email for display
      setSalesHistory((prev) => [{ ...sale, consumerEmail }, ...prev]);

      // Deduct quantity locally so the table reflects current stock
      setInventory((prev) =>
        prev.map((i) => {
          if (i.inventoryId !== selectedInv.inventoryId) return i;
          const remaining = i.quantity - qty;
          return {
            ...i,
            quantity: remaining,
            status:
              remaining === 0
                ? "OUT_OF_STOCK"
                : remaining <= 10
                  ? "LOW_STOCK"
                  : i.status,
          };
        }),
      );

      addNotification({
        title: "Sale Recorded",
        message: `Sold ${qty} units to ${consumerEmail} | Total: ₹${(qty * unitPrice).toFixed(2)}`,
        type: "success",
      });
      setShowModal(false);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        "Sale failed. Check quantity and try again.";
      setFormError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const totalRevenue = salesHistory.reduce(
    (sum, s) => sum + s.price * s.quantity,
    0,
  );

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 flex-column gap-3">
        <Spinner
          animation="border"
          style={{ color: "var(--fcx-sage-green)" }}
        />
        <span className="text-muted fw-bold">Loading Sales Module...</span>
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <CustomNavbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="d-flex flex-grow-1">
        <RetailerSidebar isCollapsed={!isSidebarOpen} />

        <div
          className={`${styles.pageWrapper} ${!isSidebarOpen ? styles.expanded : ""}`}
        >
          <Container fluid className="py-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold m-0 text-dark">Sales Management</h2>
                <p className="text-muted small mb-0 mt-1">
                  Record consumer sales — select a product below to begin
                </p>
              </div>
            </div>

            {/* Stats */}
            <Row className="mb-4 g-3">
              <Col md={3} sm={6}>
                <StatCard
                  title="Available Batches"
                  value={inventory
                    .filter((i) => i.status !== "OUT_OF_STOCK")
                    .length.toString()}
                  icon="bi-boxes"
                  variant="sage"
                />
              </Col>
              <Col md={3} sm={6}>
                <StatCard
                  title="Total Sales"
                  value={salesHistory.length.toString()}
                  icon="bi-cart-check-fill"
                  variant="info"
                />
              </Col>
              <Col md={3} sm={6}>
                <StatCard
                  title="Total Revenue"
                  value={`₹${totalRevenue.toFixed(2)}`}
                  icon="bi-currency-rupee"
                  variant="sage"
                />
              </Col>
              <Col md={3} sm={6}>
                <StatCard
                  title="Units Sold"
                  value={salesHistory
                    .reduce((s, x) => s + x.quantity, 0)
                    .toString()}
                  icon="bi-bag-check-fill"
                  variant="warning"
                />
              </Col>
            </Row>

            {/* Inventory — Sell from */}
            <div className={styles.tableCard}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className={styles.sectionTitle}>
                  <i
                    className="bi bi-boxes"
                    style={{ color: "var(--fcx-sage-green)" }}
                  ></i>
                  Select Product to Sell
                </div>
              </div>
              <div className={styles.tableWrapper}>
                <table className="table align-middle">
                  <thead>
                    <tr className="text-muted small">
                      <th className="fw-semibold">S.No</th>
                      <th className="fw-semibold">PRODUCT</th>
                      <th className="fw-semibold">AVAILABLE QTY</th>
                      <th className="fw-semibold">STATUS</th>
                      <th className="fw-semibold">RECEIVED DATE</th>
                      <th className="fw-semibold text-end">ACTION</th>
                      <th className="fw-semibold">QR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-5 text-muted">
                          <i className="bi bi-inbox fs-3 d-block mb-2"></i>
                          No inventory available. Stock will appear once a
                          distributor delivers a batch.
                        </td>
                      </tr>
                    ) : (
                      inventory.map((item, index) => {
                        const meta = statusColor(item.status);
                        const canSell = item.status !== "OUT_OF_STOCK";
                        const productName = batchNames[item.batchId] ?? "...";
                        return (
                          <tr
                            key={item.inventoryId}
                            className={styles.tableRow}
                          >
                            <td>
                              <span className="fw-bold small">{index + 1}</span>
                            </td>
                            <td>
                              <span
                                className="fw-semibold small"
                                title={item.batchId}
                              >
                                {productName}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`fw-bold ${!canSell ? "text-danger" : item.status === "LOW_STOCK" ? "text-warning" : "text-dark"}`}
                              >
                                {item.quantity}
                              </span>
                            </td>
                            <td>
                              <span
                                className={styles.statusPill}
                                style={{
                                  backgroundColor: meta.bg,
                                  color: meta.color,
                                  border: `1px solid ${meta.border}`,
                                }}
                              >
                                {item.status.replace("_", " ")}
                              </span>
                            </td>
                            <td className="text-muted small">
                              {new Date(item.createdDate).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </td>
                            <td className="text-end">
                              <Button
                                label="Sell"
                                className="btn-sm"
                                onClick={() => openSaleModal(item)}
                                disabled={!canSell}
                              />
                            </td>
                            <td>
                              <button
                                className="btn btn-sm btn-outline-success border-0"
                                onClick={() => {
                                  // Find the inventory item to get the batchId associated with this sale
                                  const invItem = inventory.find(
                                    (i) => i.inventoryId === item.inventoryId,
                                  );
                                  if (invItem) handleOpenQR(invItem.batchId);
                                }}
                                title="View Production Label"
                              >
                                <i
                                  className="bi bi-qr-code"
                                  style={{ fontSize: "1.1rem" }}
                                />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sales History */}
            {salesHistory.length > 0 && (
              <div className={`${styles.tableCard} mt-4`}>
                <div className={styles.sectionTitle}>
                  <i
                    className="bi bi-receipt-cutoff"
                    style={{ color: "var(--fcx-sage-green)" }}
                  ></i>
                  Sales History
                </div>
                <div className={styles.tableWrapper}>
                  <table className="table align-middle">
                    <thead>
                      <tr className="text-muted small">
                        <th className="fw-semibold">S.No</th>
                        <th className="fw-semibold">PRODUCT</th>
                        <th className="fw-semibold">CONSUMER</th>
                        <th className="fw-semibold">QTY</th>
                        <th className="fw-semibold">PRICE (₹)</th>
                        <th className="fw-semibold">TOTAL</th>
                        <th className="fw-semibold">DATE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salesHistory.map((sale, index) => {
                        // Resolve product name: find inventory item → get batch name
                        const invItem = inventory.find(
                          (i) => i.inventoryId === sale.inventoryId,
                        );
                        const productName = invItem
                          ? (batchNames[invItem.batchId] ??
                            shortId(sale.inventoryId))
                          : shortId(sale.inventoryId);
                        return (
                          <tr key={sale.saleId}>
                            <td>
                              <span className="fw-bold small">{index + 1}</span>
                            </td>
                            <td>
                              <span
                                className="small fw-semibold"
                                title={sale.inventoryId}
                              >
                                {productName}
                              </span>
                            </td>
                            <td className="small fw-semibold">
                              {sale.consumerEmail ?? "—"}
                            </td>
                            <td className="fw-bold">{sale.quantity}</td>
                            <td>₹{sale.price.toFixed(2)}</td>
                            <td className="fw-bold text-success">
                              ₹{(sale.quantity * sale.price).toFixed(2)}
                            </td>
                            <td className="text-muted small">
                              {new Date(sale.saleDate).toLocaleString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={5} className="text-end fw-bold">
                          Total Revenue
                        </td>
                        <td className="fw-bold text-success">
                          ₹{totalRevenue.toFixed(2)}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </Container>
          <Footer />
        </div>
      </div>

      {/* Record Sale Modal */}
      <GlobalModal
        show={showModal}
        onClose={() => {
          setShowModal(false);
          setFormError("");
        }}
        title={`Sell: ${selectedInv ? (batchNames[selectedInv.batchId] ?? shortId(selectedInv.inventoryId)) : ""}`}
        onSave={handleRecordSale}
        saveLabel="Record Sale"
        isLoading={isSaving}
      >
        {selectedInv && (
          <>
            <div className={styles.saleInfoBox}>
              <div>
                <span className={styles.saleInfoLabel}>Product</span>
                <strong>
                  {batchNames[selectedInv.batchId] ??
                    shortId(selectedInv.inventoryId)}
                </strong>
              </div>
              <div>
                <span className={styles.saleInfoLabel}>Available Quantity</span>
                <strong>{selectedInv.quantity}</strong>
              </div>
            </div>
            <InputField
              label="Consumer Email"
              type="email"
              placeholder="e.g. john@email.com"
              value={consumerEmail}
              onChange={(e) => setConsumerEmail(e.target.value)}
            />
            <Row className="g-3 mt-1">
              <Col>
                <InputField
                  label="Quantity"
                  type="number"
                  placeholder={`Max: ${selectedInv.quantity}`}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </Col>
              <Col>
                <InputField
                  label="Price per Unit (₹)"
                  type="number"
                  placeholder="e.g. 25.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </Col>
            </Row>
            {quantity && price && (
              <div className="mt-2 text-muted small">
                Total:{" "}
                <strong>
                  ₹
                  {(
                    parseFloat(price || "0") * parseInt(quantity || "0", 10)
                  ).toFixed(2)}
                </strong>
              </div>
            )}
            {formError && (
              <div className="alert alert-danger py-2 small mt-2">
                {formError}
              </div>
            )}
          </>
        )}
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
          {selectedBatchId && <BatchQRGenerator batchId={selectedBatchId} />}
          <p className="text-center text-muted x-small mt-3">
            Scan this label to track the product's journey from farm to
            retailer.
          </p>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default SalesManagement;
