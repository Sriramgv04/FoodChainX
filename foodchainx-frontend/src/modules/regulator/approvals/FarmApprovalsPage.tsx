import React, { useState, useEffect, useRef } from "react";
import { Container, Spinner, Table } from "react-bootstrap";
import CustomNavbar from "../../../components/layouts/customnavbar/CustomNavbar";
import RegulatorSidebar from "../../../components/layouts/regulatorsidebar/RegulatorSidebar";
import { Footer } from "../../../components/common/footer";
import StatusBadge from "../../../components/common/statusbadge/StatusBadge";
import FarmAuditModal from "../components/FarmAuditModal";
import regulatorService from "../../../api/regulatoryService";
import { useNotifications } from "../../../context/NotificationContext";
import styles from "../RegulatorDashboard.module.css";
import { motion } from "framer-motion";

interface FarmApproval {
  id: string;
  farmName: string;
  location: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  farmerId?: string;
}

const FarmApprovalsPage: React.FC = () => {
  const { addNotification, notifyUser } = useNotifications();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [farms, setFarms] = useState<FarmApproval[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // Tracks in-flight batch IDs to prevent double-submission per batch
  const inFlightBatches = useRef(new Set<string>());

  const [selectedFarm, setSelectedFarm] = useState<FarmApproval | null>(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [viewingFarmBatches, setViewingFarmBatches] = useState<any | null>(null);
  const [farmBatches, setFarmBatches] = useState<any[]>([]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const approvals = await regulatorService.getApprovals();
      setFarms(approvals || []);

      // Refresh drill-down if open
      if (viewingFarmBatches) {
        const freshBatches = await regulatorService.getBatchesByFarm(
          viewingFarmBatches.id,
        );
        setFarmBatches(freshBatches);
      }
    } catch (e) {
      console.warn("Failed loading farm approvals data", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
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
    if (inFlightBatches.current.has(id)) return;
    inFlightBatches.current.add(id);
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

      // Notify the farmer whose farm this batch belongs to
      if (viewingFarmBatches?.farmerId) {
        const batch = farmBatches.find((b: any) => b.batchId === id);
        notifyUser(viewingFarmBatches.farmerId, {
          title: action === 'PASSED' ? 'Batch Quality Passed' : 'Batch Quality Failed',
          message: `Your ${batch?.cropType || 'production'} batch has been ${action === 'PASSED' ? 'approved' : 'rejected'} by the regulator.`,
          type: action === 'PASSED' ? 'success' : 'error',
        });
      }

      addNotification({ title: 'Quality Status Updated', message: `Batch #${id.slice(0, 8)} marked as ${action}.`, type: action === 'PASSED' ? 'success' : 'warning' });
      await loadData(); // Refresh UI
    } catch (e) {
      console.error("[Debug] API call failed", e);
      addNotification({ title: 'Action Failed', message: 'Failed to update quality status. Check console for details.', type: 'error' });
    } finally {
      inFlightBatches.current.delete(id);
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 flex-column gap-3">
        <Spinner animation="border" variant="success" />
        <span className="text-muted fw-bold">Loading...</span>
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <CustomNavbar onToggleSidebar={() => setIsSidebarOpen((o) => !o)} />

      <div className="d-flex flex-grow-1">
        <RegulatorSidebar isCollapsed={!isSidebarOpen} />

        <motion.div
          className={`${styles.dashboardWrapper} w-100 ${!isSidebarOpen ? styles.expanded : ""}`}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <Container fluid className="py-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold m-0 text-dark">Farm Approvals</h2>
                <p className="text-muted mb-0 mt-1">
                  Review and audit registered farms
                </p>
              </div>
              <button
                onClick={() => loadData()}
                disabled={isLoading}
                style={{
                  background: "none",
                  border: "1.5px solid #6aab7a",
                  borderRadius: "6px",
                  padding: "6px 10px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  color: "#6aab7a",
                }}
              >
                {isLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <i
                    className="bi bi-arrow-clockwise"
                    style={{ fontSize: "1.2rem" }}
                  ></i>
                )}
              </button>
            </div>

            {/* Farm Approvals Table */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionTitle}>
                <i
                  className="bi bi-clipboard2-check-fill"
                  style={{ color: "var(--fcx-sage-green)" }}
                ></i>{" "}
                Farm Approvals
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.approvalTable}>
                  <thead>
                    <tr>
                      <th>Farm Name</th>
                      <th>Location</th>
                      <th>Status</th>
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
                        <td className={styles.locationCell}>{farm.location}</td>
                        <td>
                          <span
                            className={`${styles.statusChip} ${
                              farm.status === "APPROVED"
                                ? styles.chipApproved
                                : farm.status === "REJECTED"
                                  ? styles.chipRejected
                                  : ""
                            }`}
                          >
                            {farm.status}
                          </span>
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
                              className={`${styles.statusChip} ${
                                farm.status === "APPROVED"
                                  ? styles.chipApproved
                                  : styles.chipRejected
                              }`}
                            >
                              {farm.status}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {farms.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center text-muted">
                          No farm approvals found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Drill-down: Farm Batches */}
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
                      {farmBatches.map((batch, index) => (
                        <tr key={batch.batchId}>
                          <td className="fw-bold">
                            {index + 1}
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
                                    handleCropAction(batch.batchId, "PASSED")
                                  }
                                >
                                  Pass
                                </button>
                                <button
                                  className="btn btn-sm btn-danger py-0"
                                  onClick={() =>
                                    handleCropAction(batch.batchId, "REJECTED")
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
                          <td colSpan={4} className="text-center text-muted">
                            No batches found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              )}
            </div>
          </Container>
          <Footer />
        </motion.div>
      </div>

      <FarmAuditModal
        show={showAuditModal}
        onHide={() => setShowAuditModal(false)}
        farm={
          selectedFarm
            ? { id: selectedFarm.id, farmName: selectedFarm.farmName, farmerId: selectedFarm.farmerId }
            : null
        }
        onSuccess={() => loadData()}
      />
    </div>
  );
};

export default FarmApprovalsPage;
