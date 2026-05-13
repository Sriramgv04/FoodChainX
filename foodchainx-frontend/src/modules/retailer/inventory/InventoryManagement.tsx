import React, { useState, useEffect } from "react";
import { Container, Row, Col, Spinner, Modal } from "react-bootstrap";
import styles from "./InventoryManagement.module.css";

import CustomNavbar from "../../../components/layouts/customnavbar/CustomNavbar";
import RetailerSidebar from "../../../components/layouts/retailersidebar/RetailerSidebar";
import { Footer } from "../../../components/common/footer";
import StatCard from "../../../components/common/statcard/StatCard";

import { retailerService } from "../../../api/retailerService";
import type { Inventory, InventoryStatus } from "../../../api/retailerService";
import BatchQRGenerator from "../../../components/common/BatchQRGenerator";

const statusMeta = {
  AVAILABLE: { bg: "#f0fff4", color: "#276749", border: "#c6f6d5" },
  LOW_STOCK: { bg: "#fffbeb", color: "#92400e", border: "#fde68a" },
  OUT_OF_STOCK: { bg: "#fff5f5", color: "#9b2c2c", border: "#fed7d7" },
};

/** Convert UUID hex prefix to a short numeric ID for display */
const shortId = (uuid: string): string => {
  const num = parseInt(uuid.replace(/-/g, "").substring(0, 8), 16);
  return `#${(num % 100000).toString().padStart(5, "0")}`;
};

const InventoryManagement: React.FC = () => {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [filtered, setFiltered] = useState<Inventory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [statusFilter, setStatusFilter] = useState<InventoryStatus | "ALL">(
    "ALL",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [loadError, setLoadError] = useState("");
  const [batchNames, setBatchNames] = useState<Record<string, string>>({});

  const loadInventory = () => {
    setIsLoading(true);
    setLoadError("");
    const userId = localStorage.getItem("userId");
    const fetchInventory = userId
      ? retailerService.getInventoryByRetailer(userId)
      : retailerService.getAllInventory();
    fetchInventory
      .then(async (data) => {
        setInventory(data);
        setFiltered(data);

        // Fetch product names for each unique batchId
        const uniqueBatchIds = [...new Set(data.map((i) => i.batchId))];
        const nameMap: Record<string, string> = {};
        await Promise.all(
          uniqueBatchIds.map(async (batchId) => {
            try {
              const details = await retailerService.getBatchDetails(batchId);
              nameMap[batchId] = details.cropType;
            } catch {
              // Fallback: short ID if farm service unavailable
              nameMap[batchId] = shortId(batchId);
            }
          }),
        );
        setBatchNames(nameMap);
      })
      .catch((err) => {
        const status = err?.response?.status;
        const msg =
          status === 401
            ? "401 — Not authenticated. Please log in again."
            : status === 403
              ? "403 — Access denied. Ensure you are logged in as RETAILER."
              : !status
                ? "Network error — Gateway not reachable at port 8090. Is it running?"
                : `Error ${status}: ${err?.response?.data?.message || err.message}`;
        setLoadError(msg);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    let result = inventory;
    if (statusFilter !== "ALL")
      result = result.filter((i) => i.status === statusFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (i) =>
          (batchNames[i.batchId] ?? "").toLowerCase().includes(q),
      );
    }
    setFiltered(result);
  }, [inventory, statusFilter, searchQuery, batchNames]);

  const available = inventory.filter((i) => i.status === "AVAILABLE").length;
  const lowStock = inventory.filter((i) => i.status === "LOW_STOCK").length;
  const outOfStock = inventory.filter(
    (i) => i.status === "OUT_OF_STOCK",
  ).length;
  const [showQrModal, setShowQrModal] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);

  const handleOpenQR = (batchId: string) => {
    setSelectedBatchId(batchId);
    setShowQrModal(true);
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 flex-column gap-3">
        <Spinner
          animation="border"
          style={{ color: "var(--fcx-sage-green)" }}
        />
        <span className="text-muted fw-bold">Loading Inventory...</span>
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <CustomNavbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}/>

      <div className="d-flex flex-grow-1">
        <RetailerSidebar isCollapsed={!isSidebarOpen} />

        <div
          className={`${styles.pageWrapper} ${!isSidebarOpen ? styles.expanded : ""}`}
        >
          <Container fluid className="py-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold m-0 text-dark">Inventory Management</h2>
                <p className="text-muted small mb-0 mt-1">
                  Stock received from distributors via the logistics pipeline
                </p>
              </div>
              <button
                className={styles.refreshBtn}
                onClick={loadInventory}
                title="Refresh"
              >
                <i className="bi bi-arrow-clockwise"></i>
              </button>
            </div>

            {/* API Error Banner */}
            {loadError && (
              <div className={styles.errorBanner}>
                <i className="bi bi-exclamation-circle-fill"></i>
                <div>
                  <strong>Failed to load inventory data</strong>
                  <div style={{ fontSize: "0.82rem", marginTop: 2 }}>
                    {loadError}
                  </div>
                </div>
                <button className={styles.errorRetry} onClick={loadInventory}>
                  Retry
                </button>
              </div>
            )}

            {/* Stats */}
            <Row className="mb-4 g-3">
              <Col md={3} sm={6}>
                <StatCard
                  title="Total Batches"
                  value={inventory.length.toString()}
                  icon="bi-boxes"
                  variant="sage"
                />
              </Col>
              <Col md={3} sm={6}>
                <StatCard
                  title="Available"
                  value={available.toString()}
                  icon="bi-check-circle-fill"
                  variant="sage"
                />
              </Col>
              <Col md={3} sm={6}>
                <StatCard
                  title="Low Stock"
                  value={lowStock.toString()}
                  icon="bi-exclamation-triangle-fill"
                  variant="warning"
                />
              </Col>
              <Col md={3} sm={6}>
                <StatCard
                  title="Out of Stock"
                  value={outOfStock.toString()}
                  icon="bi-x-circle-fill"
                  variant="danger"
                />
              </Col>
            </Row>

            {/* Low stock alert */}
            {lowStock > 0 && (
              <div className={styles.alertBanner}>
                <i className="bi bi-exclamation-triangle-fill"></i>
                <span>
                  <strong>
                    {lowStock} batch{lowStock > 1 ? "es are" : " is"} running
                    low
                  </strong>{" "}
                  — contact your distributor to restock.
                </span>
              </div>
            )}

            {/* Filter bar */}
            <div className={styles.filterBar}>
              <div className={styles.searchWrapper}>
                <i className="bi bi-search"></i>
                <input
                  type="text"
                  placeholder="Search by product name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                />
              </div>
              <select
                className={styles.filterSelect}
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as InventoryStatus | "ALL")
                }
              >
                <option value="ALL">All Statuses</option>
                <option value="AVAILABLE">Available</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </select>
            </div>

            {/* Inventory Table */}
            <div className={styles.tableCard}>
              <div className="mb-3">
                <span className="text-muted small fw-semibold">
                  {filtered.length} record{filtered.length !== 1 ? "s" : ""}{" "}
                  found
                </span>
              </div>
              <div className={styles.tableWrapper}>
                <table className="table align-middle">
                  <thead>
                    <tr className="text-muted small">
                      <th className="fw-semibold">S.No</th>
                      <th className="fw-semibold">PRODUCT</th>
                      <th className="fw-semibold">QUANTITY</th>
                      <th className="fw-semibold">STATUS</th>
                      <th className="fw-semibold">RECEIVED DATE</th>
                      <th className="fw-semibold text-end">QR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-5 text-muted">
                          <i className="bi bi-inbox fs-3 d-block mb-2"></i>
                          {inventory.length === 0
                            ? "No inventory yet. Stock will appear here once a distributor delivers a batch."
                            : "No records match your filters."}
                        </td>
                      </tr>
                    ) : (
                      filtered.map((item, index) => {
                        const meta =
                          statusMeta[item.status] ?? statusMeta.OUT_OF_STOCK;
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
                              <div
                                className="fw-semibold small"
                                title={item.batchId}
                              >
                                {productName}
                              </div>
                            </td>
                            <td>
                              <span
                                className={`fw-bold ${item.status === "OUT_OF_STOCK" ? "text-danger" : item.status === "LOW_STOCK" ? "text-warning" : "text-dark"}`}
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
                              {new Date(item.createdDate).toLocaleString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </td>
                            <td className="text-end">
                              <button
                                className="btn btn-sm btn-outline-success border-0"
                                onClick={() => handleOpenQR(item.batchId)}
                                title="View QR Label"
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
          </Container>
          <Footer />
        </div>
      </div>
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

export default InventoryManagement;
