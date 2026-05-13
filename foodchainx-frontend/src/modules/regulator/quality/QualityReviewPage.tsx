import React, { useState, useEffect, useRef } from "react";
import { Container, Spinner } from "react-bootstrap";
import CustomNavbar from "../../../components/layouts/customnavbar/CustomNavbar";
import RegulatorSidebar from "../../../components/layouts/regulatorsidebar/RegulatorSidebar";
import { Footer } from "../../../components/common/footer";
import regulatorService from "../../../api/regulatoryService";
import { useNotifications } from "../../../context/NotificationContext";
import styles from "../RegulatorDashboard.module.css";
import { motion } from "framer-motion";

interface CropQualityItem {
  id: string;
  cropType: string;
  quantity: number;
  harvestDate: string;
  farmName: string;
  farmId: string;
  quality: string;
  status: "PENDING" | "PASSED" | "REJECTED" | "UNDER_REVIEW";
}

const QualityReviewPage: React.FC = () => {
  const { addNotification, notifyUser } = useNotifications();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [crops, setCrops] = useState<CropQualityItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // Tracks in-flight batch IDs to prevent double-submission per batch
  const inFlightBatches = useRef(new Set<string>());

  const loadData = async () => {
    setIsLoading(true);
    try {
      const quality = await regulatorService.getQualityReviews();
      setCrops(quality || []);
    } catch (e) {
      console.warn("Failed loading quality review data", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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

      addNotification({ title: 'Quality Decision Recorded', message: `Batch #${id.slice(0, 8)} marked as ${action}.`, type: action === 'PASSED' ? 'success' : 'warning' });

      // Notify the farmer who owns this batch
      const crop = crops.find(c => c.id === id);
      if (crop?.farmId) {
        try {
          const farm = await regulatorService.getFarmById(crop.farmId);
          if (farm?.farmerId) {
            notifyUser(farm.farmerId, {
              title: action === 'PASSED' ? 'Batch Quality Passed' : 'Batch Quality Failed',
              message: `Your ${crop.cropType} batch has been ${action === 'PASSED' ? 'approved' : 'rejected'} by the regulator.`,
              type: action === 'PASSED' ? 'success' : 'error',
            });
          }
        } catch (_) { /* non-critical — don't block the main flow */ }
      }

      await loadData();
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
                <h2 className="fw-bold m-0 text-dark">Crop Quality Review</h2>
                <p className="text-muted mb-0 mt-1">
                  Inspect and approve pending batch submissions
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

            {/* Crop Quality Review */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionTitle}>
                <i
                  className="bi bi-patch-check-fill"
                  style={{ color: "var(--fcx-sage-green)" }}
                ></i>{" "}
                Crop Quality Review
              </div>
              <div className={styles.qualityList}>
                {crops.length === 0 && (
                  <p className="text-muted small ps-2 mb-0">
                    No batches awaiting inspection.
                  </p>
                )}
                {crops.map((crop, index) => (
                  <div key={crop.id} className={styles.qualityRow}>
                    <div className={styles.qualityInfo}>
                      <span className={styles.farmLabel}>{crop.cropType}</span>
                      <span className={styles.farmName}>
                        {crop.quantity}kg &middot;{" "}
                        {crop.harvestDate
                          ? new Date(crop.harvestDate).toLocaleDateString()
                          : "N/A"}
                      </span>
                      <span
                        className="text-muted"
                        style={{ fontSize: "0.7rem" }}
                      >
                        #{index + 1}
                      </span>
                    </div>
                    <div className={styles.qualityActions}>
                      {crop.status === "PENDING" ? (
                        <>
                          <button
                            className={styles.btnApprove}
                            onClick={() => handleCropAction(crop.id, "PASSED")}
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
                          className={`${styles.statusChip} ${
                            crop.status === "PASSED"
                              ? styles.chipApproved
                              : styles.chipRejected
                          }`}
                        >
                          {crop.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Container>
          <Footer />
        </motion.div>
      </div>
    </div>
  );
};

export default QualityReviewPage;
