import React, { useState, useEffect } from "react";
import { Container, Row, Col, Spinner, Table } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import CustomNavbar from "../../components/layouts/customnavbar/CustomNavbar";
import RegulatorSidebar from "../../components/layouts/regulatorsidebar/RegulatorSidebar";
import StatCard from "../../components/common/statcard/StatCard";
import { Footer } from "../../components/common/footer";
import styles from "./RegulatorDashboard.module.css";
import { motion } from "framer-motion";

// --- Components ---
import FarmAuditModal from "./components/FarmAuditModal";
import StatusBadge from "../../components/common/statusbadge/StatusBadge";

// --- Types & Services ---
import regulatorService from "../../api/regulatoryService";
import { useNotifications } from "../../context/NotificationContext";

interface NotificationItem {
  id: string;
  type: "pending" | "success" | "error" | "info";
  message: string;
}

interface FarmApproval {
  id: string;
  farmName: string;
  location: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

interface CropQualityItem {
  id: string;
  cropType: string;
  quantity: number;
  harvestDate: string;
  farmName: string;
  quality: string;
  status: "PENDING" | "PASSED" | "REJECTED" | "UNDER_REVIEW";
}

interface ReportItem {
  id: string;
  name: string;
  icon: string;
}

const NotifDot: React.FC<{ type: NotificationItem["type"] }> = ({ type }) => {
  const colorMap = {
    pending: styles.dotPending,
    success: styles.dotSuccess,
    error: styles.dotError,
    info: styles.dotInfo,
  };
  return <span className={`${styles.dot} ${colorMap[type]}`} />;
};

const RegulatorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [farms, setFarms] = useState<FarmApproval[]>([]);
  const [crops, setCrops] = useState<CropQualityItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [selectedFarm, setSelectedFarm] = useState<FarmApproval | null>(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [viewingFarmBatches, setViewingFarmBatches] = useState<any | null>(
    null,
  );
  const [farmBatches, setFarmBatches] = useState<any[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [approvals, quality, reportsData, alerts] = await Promise.all([
        regulatorService.getApprovals(),
        regulatorService.getQualityReviews(),
        regulatorService.getReports(),
        regulatorService.getAlerts(),
      ]);

      setFarms(approvals || []);
      setCrops(quality || []);
      setReports(reportsData || []);
      setNotifications(
        (alerts || []).map((a: any) => ({
          id: a.notificationId || a.id,
          type: a.category === "CRITICAL" ? "error" : "info",
          message: a.message,
        })),
      );

      // Refresh drill-down if open
      if (viewingFarmBatches) {
        const freshBatches = await regulatorService.getBatchesByFarm(
          viewingFarmBatches.id,
        );
        setFarmBatches(freshBatches);
      }
    } catch (e) {
      console.warn("Failed loading regulator data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const iv = setInterval(loadData, 30000);
    return () => clearInterval(iv);
  }, []);

  const handleAuditClick = (farm: FarmApproval) => {
    setSelectedFarm(farm);
    setShowAuditModal(true);
  };

  const handleToggleFarmDetails = async (farm: FarmApproval) => {
    if (viewingFarmBatches?.id === farm.id) {
      setViewingFarmBatches(null);
      return;
    }
    if (farm.status !== "APPROVED") return;

    try {
      const data = await regulatorService.getBatchesByFarm(farm.id);
      setFarmBatches(data);
      setViewingFarmBatches(farm);
    } catch (e) {
      console.error("Error loading farm batches", e);
    }
  };

  const handleCropAction = async (
    id: string,
    action: "PASSED" | "REJECTED",
  ) => {
    console.log(`[Debug] Initiating ${action} for batch: ${id}`);

    try {
      // 1. Retrieve the user object
      const storedUser = localStorage.getItem("user");
      const userEmail = localStorage.getItem("userEmail");
      console.log("[Debug] Raw user string from storage:", storedUser);

      let inspectorId = null;

      if (storedUser) {
        const userObj = JSON.parse(storedUser);
        inspectorId = userObj.userId || userObj.uid || userObj.id;
      }

      if (!inspectorId && userEmail) {
        console.log("[Debug] ID missing, fetching UUID for:", userEmail);
        try {
          inspectorId = await regulatorService.getUserIdByEmail(userEmail);
        } catch (err) {
          console.error("[Debug] Failed to rescue UUID from email", err);
        }
      }

      console.log("[Debug] Resolved Inspector ID:", inspectorId);

      // 3. Validation
      if (!inspectorId) {
        addNotification({ title: 'Session Error', message: 'Could not verify your Regulator UUID. Please re-login.', type: 'error' });
        return;
      }

      // 4. Call the service
      await regulatorService.updateQualityStatus(id, action, inspectorId);
      console.log(`[Debug] ${action} successfully submitted for batch ${id}`);

      addNotification({ title: 'Quality Status Updated', message: `Batch #${id.slice(0, 8)} marked as ${action}.`, type: action === 'PASSED' ? 'success' : 'warning' });
      await loadData(); // Refresh UI
    } catch (e) {
      console.error("[Debug] API call failed", e);
      addNotification({ title: 'Action Failed', message: 'Failed to update quality status. Check console for details.', type: 'error' });
    }
  };

  const pendingFarms = farms.filter((f) => f.status === "PENDING").length;
  const pendingCrops = crops.filter((c) => c.status === "PENDING").length;
  const totalAlerts = notifications.filter((n) => n.type === "error").length;

  return (
    <div className="min-vh-100 d-flex flex-column">
      <CustomNavbar onToggleSidebar={() => setIsSidebarOpen((o) => !o)} />

      <div className="d-flex flex-grow-1">
        <RegulatorSidebar isCollapsed={!isSidebarOpen} />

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
                <h2 className="fw-bold m-0 text-dark">Regulator Dashboard</h2>
                <p className="text-muted mb-0 mt-1">Monitor farm compliance and supply chain integrity</p>
              </div>
              <button
                onClick={() => loadData()}
                disabled={loading}
                style={{ background: 'none', border: '1.5px solid #6aab7a', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#6aab7a' }}
              >
                {loading ? <Spinner size="sm" /> : <i className="bi bi-arrow-clockwise" style={{ fontSize: '1.2rem' }}></i>}
              </button>
            </div>

            {/* Stat Cards */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            >
              <Row className="mb-4 g-3">
                <Col xs={12} sm={6} xl={3}>
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0 },
                    }}
                  >
                    <StatCard
                      title="Pending Approvals"
                      value={pendingFarms}
                      icon="bi-hourglass-split"
                      variant="warning"
                    />
                  </motion.div>
                </Col>
                <Col xs={12} sm={6} xl={3}>
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0 },
                    }}
                  >
                    <StatCard
                      title="Quality Reviews"
                      value={pendingCrops}
                      icon="bi-patch-check"
                      variant="sage"
                    />
                  </motion.div>
                </Col>
                <Col xs={12} sm={6} xl={3}>
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0 },
                    }}
                  >
                    <StatCard
                      title="Open Reports"
                      value={reports.length}
                      icon="bi-file-bar-graph"
                      variant="info"
                    />
                  </motion.div>
                </Col>
                <Col xs={12} sm={6} xl={3}>
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0 },
                    }}
                  >
                    <StatCard
                      title="Active Alerts"
                      value={totalAlerts}
                      icon="bi-exclamation-triangle"
                      variant="danger"
                    />
                  </motion.div>
                </Col>
              </Row>
            </motion.div>

            {/* Quick Actions */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionTitle}>
                <i className="bi bi-lightning-charge" style={{ color: 'var(--fcx-sage-green)' }}></i> Quick Actions
              </div>
              <Row className="g-3">
                <Col md={4}>
                  <div className={styles.actionCard} onClick={() => navigate('/regulator/approvals')}>
                    <div className={styles.actionIcon}><i className="bi bi-clipboard2-check-fill"></i></div>
                    <h6>Farm Approvals</h6>
                    <small>Review and audit farm applications</small>
                  </div>
                </Col>
                <Col md={4}>
                  <div className={styles.actionCard} onClick={() => navigate('/regulator/quality')}>
                    <div className={styles.actionIcon}><i className="bi bi-patch-check-fill"></i></div>
                    <h6>Quality Review</h6>
                    <small>Inspect and approve crop batches</small>
                  </div>
                </Col>
                <Col md={4}>
                  <div className={styles.actionCard} onClick={() => navigate('/regulator/reports')}>
                    <div className={styles.actionIcon}><i className="bi bi-bar-chart-fill"></i></div>
                    <h6>Reports</h6>
                    <small>View compliance and audit reports</small>
                  </div>
                </Col>
              </Row>
            </div>

            {/* Data Sections */}
            <Row className="g-4">
              <Col lg={6}>
                {/* Crop Quality Review */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <i className="bi bi-patch-check-fill" style={{ color: 'var(--fcx-sage-green)' }}></i> Crop Quality Review
                  </div>
                  <div className={styles.qualityList}>
                    {crops.length === 0 && (
                      <p className="text-muted small ps-2 mb-0">
                        No batches awaiting inspection.
                      </p>
                    )}
                    {crops.map((crop, cropIdx) => (
                      <div key={crop.id} className={styles.qualityRow}>
                        <div className={styles.qualityInfo}>
                          <span className={styles.farmLabel}>
                            {crop.cropType}
                          </span>
                          <span className={styles.farmName}>
                            {crop.quantity}kg &middot;{" "}
                            {crop.harvestDate
                              ? new Date(
                                  crop.harvestDate,
                                ).toLocaleDateString()
                              : "N/A"}
                          </span>
                          <span
                            className="text-muted"
                            style={{ fontSize: "0.7rem" }}
                          >
                            #{cropIdx + 1}
                          </span>
                        </div>
                        <div className={styles.qualityActions}>
                          {crop.status === "PENDING" ? (
                            <>
                              <button
                                className={styles.btnApprove}
                                onClick={() =>
                                  handleCropAction(crop.id, "PASSED")
                                }
                              >
                                Pass
                              </button>
                              <button
                                className={styles.btnReview}
                                onClick={() =>
                                  handleCropAction(crop.id, "REJECTED")
                                }
                              >
                                Fail
                              </button>
                            </>
                          ) : (
                            <span
                              className={`${styles.statusChip} ${crop.status === "PASSED" ? styles.chipApproved : styles.chipRejected}`}
                            >
                              {crop.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notifications */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <i className="bi bi-bell-fill" style={{ color: 'var(--fcx-sage-green)' }}></i> Notifications
                  </div>
                  <ul className={styles.notifList}>
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <li key={n.id} className={styles.notifItem}>
                          <NotifDot type={n.type} />
                          <span className={styles.notifMessage}>
                            {n.message}
                          </span>
                        </li>
                      ))
                    ) : (
                      <li className="text-muted small ps-2">
                        No new notifications.
                      </li>
                    )}
                  </ul>
                </div>
              </Col>

              <Col lg={6}>
                {/* Farm Approvals */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <i className="bi bi-clipboard2-check-fill" style={{ color: 'var(--fcx-sage-green)' }}></i> Farm Approvals
                  </div>
                  <div className={styles.tableWrapper}>
                    <table className={styles.approvalTable}>
                      <thead>
                        <tr>
                          <th>Farm Name</th>
                          <th>Location</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {farms.map((farm) => (
                          <tr key={farm.id}>
                            <td className={styles.farmCell}>
                              <span
                                style={{
                                  cursor:
                                    farm.status === "APPROVED"
                                      ? "pointer"
                                      : "default",
                                  color:
                                    farm.status === "APPROVED"
                                      ? "#2c5282"
                                      : "inherit",
                                  textDecoration:
                                    farm.status === "APPROVED"
                                      ? "underline"
                                      : "none",
                                }}
                                onClick={() => handleToggleFarmDetails(farm)}
                              >
                                {farm.farmName}{" "}
                                {farm.status === "APPROVED" && (
                                  <i className="bi bi-search ms-2 small"></i>
                                )}
                              </span>
                            </td>
                            <td className={styles.locationCell}>
                              {farm.location}
                            </td>
                            <td className="text-end">
                              {farm.status === "PENDING" ? (
                                <button
                                  className={styles.btnApproveText}
                                  onClick={() => handleAuditClick(farm)}
                                >
                                  <i className="bi bi-clipboard-check me-1"></i>{" "}
                                  Audit
                                </button>
                              ) : (
                                <span
                                  className={`${styles.statusChip} ${farm.status === "APPROVED" ? styles.chipApproved : styles.chipRejected}`}
                                >
                                  {farm.status}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {viewingFarmBatches && (
                    <div className="mt-4 p-3 bg-light rounded border">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <h6 className="fw-bold m-0 text-primary">
                          Batches: {viewingFarmBatches.farmName}
                        </h6>
                        <button
                          className="btn-close small"
                          style={{ fontSize: "0.7rem" }}
                          onClick={() => setViewingFarmBatches(null)}
                        ></button>
                      </div>
                      <Table size="sm" hover className="small m-0">
                        <thead>
                          <tr>
                            <th>S.No</th>
                            <th>Crop</th>
                            <th>Status</th>
                            <th className="text-end">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {farmBatches.map((batch, batchIdx) => (
                            <tr key={batch.batchId}>
                              <td className="fw-bold">
                                {batchIdx + 1}
                              </td>
                              <td className="fw-bold">{batch.cropType}</td>
                              <td>
                                <StatusBadge status={batch.qualityStatus} />
                              </td>
                              <td className="text-end">
                                {batch.qualityStatus === "PENDING" && (
                                  <div className="d-flex gap-1 justify-content-end">
                                    <button
                                      className="btn btn-sm btn-success py-0"
                                      onClick={() =>
                                        handleCropAction(
                                          batch.batchId,
                                          "PASSED",
                                        )
                                      }
                                    >
                                      Pass
                                    </button>
                                    <button
                                      className="btn btn-sm btn-danger py-0"
                                      onClick={() =>
                                        handleCropAction(
                                          batch.batchId,
                                          "REJECTED",
                                        )
                                      }
                                    >
                                      Fail
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                          {farmBatches.length === 0 && (
                            <tr>
                              <td
                                colSpan={4}
                                className="text-center text-muted"
                              >
                                No batches found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                    </div>
                  )}
                </div>

                {/* Reports */}
                <div className={styles.sectionCard}>
                  <div className={styles.sectionTitle}>
                    <i className="bi bi-bar-chart-fill" style={{ color: 'var(--fcx-sage-green)' }}></i> Reports
                  </div>
                  <ul className={styles.reportList}>
                    {reports.map((report) => (
                      <li key={report.id} className={styles.reportItem}>
                        <div className={styles.reportLeft}>
                          <div className={styles.reportIconWrap}>
                            <i className={`bi ${report.icon}`} />
                          </div>
                          <span className={styles.reportName}>
                            {report.name}
                          </span>
                        </div>
                        <button className={styles.viewBtn}>
                          View <i className="bi bi-chevron-right" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </Col>
            </Row>
          </Container>
          <Footer />
        </motion.div>
      </div>

      <FarmAuditModal
        show={showAuditModal}
        onHide={() => setShowAuditModal(false)}
        farm={
          selectedFarm
            ? { id: selectedFarm.id, farmName: selectedFarm.farmName }
            : null
        }
        onSuccess={() => loadData()}
      />
    </div>
  );
};

export default RegulatorDashboard;
