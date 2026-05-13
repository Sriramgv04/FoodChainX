import React, { useState, useEffect, useCallback } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Alert,
  Badge,
  Button,
  Spinner,
} from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import styles from "./ConsumerDashboard.module.css";
import api from "../../api/axiosInstance";

// Layout Components
import CustomNavbar from "../../components/layouts/customnavbar/CustomNavbar";
import { Footer } from "../../components/common/footer";
import QRScanner from "../../components/common/QRScanner";
import { useNotifications } from "../../context/NotificationContext";

interface HistoryItem {
  date: string;
  status: string;
  farmName?: string;
  distributorName?: string;
  retailerName?: string;
  description?: string;
  location?: string;
}

interface TraceabilityData {
  batchId: string;
  trackingAlias?: string;
  cropType?: string;
  farmName?: string;
  farmLocation?: string;
  distributorName?: string;
  distributorLocation?: string;
  retailerName?: string;
  retailerLocation?: string;
  consumerName?: string;
  consumerLocation?: string;
  status?: string;
  isQualityCertified?: boolean;
  qualityGrade?: string;
  compliantStatus?: string;
  certifications?: string;
  description?: string;
  history: HistoryItem[];
}

const ConsumerDashboard: React.FC = () => {
  const { addNotification } = useNotifications();
  const [batchId, setBatchId] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [traceData, setTraceData] = useState<TraceabilityData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userName, setUserName] = useState("User");
  const [userRole, setUserRole] = useState<string>("");
  const [userId, setUserId] = useState<string>("");
  const [showScanner, setShowScanner] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        setUserName(userObj.name || "User");
        setUserRole(userObj.role || "");
        setUserId(userObj.uid || "");
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }
  }, []);

  const fetchData = useCallback(async (id: string) => {
    if (!id || id.trim() === "") return;

    let cleanId = id.trim().replace(/^["'](.+(?=["']$))["']$/, "$1");
    setLoading(true);
    setError(null);

    try {
      let finalBatchId = cleanId;

      if (cleanId.startsWith("FCX")) {
        try {
          const resolutionRes = await api.get(`/api/consumer/trace/${cleanId}`);
          finalBatchId = resolutionRes.data.batchId;
        } catch (err) {
          setError("Could not resolve tracking alias.");
          setLoading(false);
          return;
        }
      }

      const res = await api.get(`/api/consumer/history/${finalBatchId}`);

      if (res.data && res.data.length > 0) {
        const rawData = res.data.sort(
          (a: any, b: any) =>
            new Date(b.date).getTime() - new Date(a.date).getTime(),
        );

        const filteredHistory = rawData.reduce(
          (acc: HistoryItem[], current: HistoryItem) => {
            const lastItem = acc[acc.length - 1];
            if (!lastItem || lastItem.status !== current.status) {
              acc.push(current);
            }
            return acc;
          },
          [],
        );

        setHistory(filteredHistory);

        const latestRecord = res.data[0];
        const originRecord = res.data.at(-1);

        setTraceData({
          batchId: finalBatchId,
          trackingAlias: latestRecord?.trackingAlias,
          cropType: latestRecord?.cropType,
          farmName: originRecord?.farmName,
          farmLocation: originRecord?.farmLocation,
          distributorName: latestRecord?.distributorName,
          distributorLocation: latestRecord?.distributorLocation,
          retailerName: latestRecord?.retailerName,
          retailerLocation: latestRecord?.retailerLocation,
          status: latestRecord?.status,
          isQualityCertified: latestRecord?.isQualityCertified,
          qualityGrade: latestRecord?.qualityGrade,
          compliantStatus: latestRecord?.compliantStatus,
          certifications: latestRecord?.certifications,
          description: latestRecord?.description,
          history: filteredHistory,
        });
        addNotification({ title: 'Product Traced', message: `Supply chain data loaded for batch ${finalBatchId.slice(0, 8)}...`, type: 'success' });
      } else {
        setError("No history found for this product.");
        addNotification({ title: 'No Records Found', message: 'No supply chain history found for this batch ID.', type: 'warning' });
      }
    } catch {
      setError(
        "The tracking service is not responding. Please check your connection.",
      );
      addNotification({ title: 'Tracking Unavailable', message: 'The tracking service is not responding. Please check your connection.', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInitiateShipment = async () => {
    if (!traceData) return;
    try {
      await api.post(`/api/logistics/shipments`, {
        batchId: traceData.batchId,
        distributorId: userId,
        departureDate: new Date().toISOString(),
      });
      fetchData(traceData.batchId);
      addNotification({ title: 'Shipment Initiated', message: `Batch ${traceData.batchId.slice(0, 8)}... marked as received for transit.`, type: 'success' });
    } catch (err) {
      addNotification({ title: 'Shipment Failed', message: 'Failed to initiate shipment. Please try again.', type: 'error' });
    }
  };

  const handleLogDelivery = async () => {
    if (!traceData) return;
    try {
      await api.put(`/api/regulatory/trace/${traceData.batchId}/status`, null, {
        params: {
          status: "ON_SHELF_AT_STORE",
          retailerId: userId,
        },
      });
      fetchData(traceData.batchId);
      addNotification({ title: 'Delivery Confirmed', message: `Stock arrival confirmed — batch is now on shelf at store.`, type: 'success' });
    } catch (err) {
      addNotification({ title: 'Delivery Failed', message: 'Failed to confirm stock arrival. Please try again.', type: 'error' });
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    let idFromUrl = params.get("batchId");
    if (idFromUrl) {
      setBatchId(idFromUrl);
      fetchData(idFromUrl);
    }
  }, [location.search, fetchData]);

  const handleSearch = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (batchId)
      navigate(`/track?batchId=${batchId.trim()}`, { replace: true });
  };

  const stages = [
    { key: "HARVESTED", label: traceData?.farmName || "Farm", icon: "tree" },
    {
      key: "IN_TRANSIT",
      label: traceData?.distributorName || "Distributor",
      icon: "truck",
    },
    { key: "ARRIVED_AT_WAREHOUSE", label: "Warehouse", icon: "building" },
    {
      key: "ON_SHELF_AT_STORE",
      label: traceData?.retailerName || "Retailer",
      icon: "shop",
    },
    { key: "SOLD", label: "Consumer", icon: "person" },
  ];

  const getStageStatus = (stageKey: string) => {
    if (history.length === 0) return "Pending";
    const stageOrder = [
      "HARVESTED",
      "IN_TRANSIT",
      "ARRIVED_AT_WAREHOUSE",
      "ON_SHELF_AT_STORE",
      "SOLD",
    ];
    const currentIndex = stageOrder.indexOf(history[0].status);
    const targetIndex = stageOrder.indexOf(stageKey);
    if (currentIndex > targetIndex) return "Completed";
    if (currentIndex === targetIndex) return "Active";
    return "Pending";
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      {/* Sidebar removal implies onToggle is no longer needed here */}
      <CustomNavbar />

      <div className="d-flex flex-grow-1">
        {/* Expanded class used to ensure margin-left is 0 */}
        <div className={`${styles.dashboardWrapper} w-100 ${styles.expanded}`}>
          <motion.div
            className="w-100"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <Container fluid className="py-4 px-lg-5">
              <div className="mb-4">
                <h2 className="fw-bold m-0">Welcome back, {userName}</h2>
                <p className="text-muted">
                  Track your food's journey from farm to table
                </p>
              </div>

              {/* Scan Card */}
              <Card className={styles.mainCard + " mb-4 overflow-hidden"}>
                <Row className="g-0 align-items-stretch">
                  <Col
                    md={7}
                    className="p-4 bg-white d-flex flex-column justify-content-center"
                  >
                    <h5 className="fw-bold mb-3">Blockchain Traceability</h5>
                    <p className="text-muted small mb-4">
                      Enter your Batch ID or use the secure scanner to verify
                      product origin and quality certifications.
                    </p>
                    <Form onSubmit={handleSearch} className="d-flex gap-2">
                      <Form.Control
                        placeholder="Enter Batch ID or Alias (e.g., FCX-XXXX)"
                        value={batchId}
                        onChange={(e) => setBatchId(e.target.value)}
                        className={styles.customInput}
                      />
                      <button className={styles.primaryBtn} type="submit">
                        {loading ? "..." : "Trace"}
                      </button>
                    </Form>
                  </Col>

                  <Col md={5}>
                    <div className={styles.heroImageContainer}>
                      {showScanner ? (
                        <div className="w-100 p-3 h-100 position-relative d-flex align-items-center justify-content-center">
                          <button
                            className={styles.closeScannerBtn}
                            onClick={() => setShowScanner(false)}
                          >
                            <i className="bi bi-x-lg"></i>
                          </button>
                          <div className="w-100" style={{ maxWidth: "350px" }}>
                            <QRScanner />
                          </div>
                        </div>
                      ) : (
                        <div
                          className={styles.qrPlaceholder}
                          onClick={() => setShowScanner(true)}
                          style={{ cursor: "pointer" }}
                        >
                          <i
                            className={`bi bi-qr-code-scan ${styles.scanIcon}`}
                          ></i>
                          <span className={styles.scanText}>
                            ACTIVATE SCANNER
                          </span>
                          <div className="text-white-50 x-small mt-2">
                            Secure Camera Verification
                          </div>
                        </div>
                      )}
                    </div>
                  </Col>
                </Row>
              </Card>

              {history.length > 0 && (
                <>
                  {/* Traceability Details Header */}
                  <Card className={styles.mainCard + " p-4 mb-4"}>
                    <div className="d-flex justify-content-between align-items-center mb-5">
                      <h6 className="fw-bold text-uppercase small m-0 text-muted">
                        Product Traceability
                      </h6>
                      <Badge pill className={styles.liveBadge}>
                        Live Trace
                      </Badge>
                    </div>

                    <Row className="align-items-center">
                      <Col md={8}>
                        <h1
                          className="fw-bold mb-1"
                          style={{
                            color: "var(--fcx-sage-green)",
                            fontSize: "2.8rem",
                          }}
                        >
                          {traceData?.cropType || "N/A"}
                        </h1>
                        <p className="text-muted mb-5 fs-5">
                          Verified Supply Chain Record
                        </p>

                        <div className="d-flex flex-column gap-4">
                          <div className="d-flex align-items-center gap-4 py-1">
                            <div
                              style={{ width: "45px" }}
                              className="text-center"
                            >
                              <i className="bi bi-leaf text-sage fs-2"></i>
                            </div>
                            <span
                              className="text-secondary fs-4"
                              style={{ minWidth: "120px" }}
                            >
                              Crop:
                            </span>
                            <span className="text-dark fw-bold fs-4">
                              {traceData?.cropType || "N/A"}
                            </span>
                          </div>

                          <div className="d-flex align-items-center gap-4 py-1">
                            <div
                              style={{ width: "45px" }}
                              className="text-center"
                            >
                              <i className="bi bi-geo-alt text-sage fs-2"></i>
                            </div>
                            <span
                              className="text-secondary fs-4"
                              style={{ minWidth: "120px" }}
                            >
                              Farm:
                            </span>
                            <span className="text-dark fw-bold fs-4">
                              {traceData?.farmName || "N/A"}
                            </span>
                          </div>

                          <div className="d-flex align-items-center gap-4 py-1">
                            <div
                              style={{ width: "45px" }}
                              className="text-center"
                            >
                              <i className="bi bi-truck text-sage fs-2"></i>
                            </div>
                            <span
                              className="text-secondary fs-4"
                              style={{ minWidth: "120px" }}
                            >
                              Distributor:
                            </span>
                            <span className="text-dark fw-bold fs-4">
                              {traceData?.distributorName || "N/A"}
                            </span>
                          </div>

                          <div className="d-flex align-items-center gap-4 py-1">
                            <div
                              style={{ width: "45px" }}
                              className="text-center"
                            >
                              <i className="bi bi-shop text-sage fs-2"></i>
                            </div>
                            <span
                              className="text-secondary fs-4"
                              style={{ minWidth: "120px" }}
                            >
                              Retailer:
                            </span>
                            <span className="text-dark fw-bold fs-4">
                              {traceData?.retailerName || "N/A"}
                            </span>
                          </div>
                        </div>
                      </Col>

                      <Col md={4} className="border-start ps-lg-5 mt-5 mt-md-0">
                        <div className="d-flex flex-column gap-5">
                          <div className="d-flex align-items-center gap-3">
                            <i
                              className="bi bi-patch-check-fill text-success"
                              style={{ fontSize: "2.5rem" }}
                            ></i>
                            <div>
                              <div className="fw-bold fs-4">Certified</div>
                              <div className="text-muted fs-6">
                                USDA Organic • Non-GMO
                              </div>
                            </div>
                          </div>
                          <div className="d-flex align-items-center gap-3">
                            <i
                              className="bi bi-award text-primary"
                              style={{ fontSize: "2.5rem" }}
                            ></i>
                            <div>
                              <div className="fw-bold fs-4">Quality Grade</div>
                              <div className="text-muted fs-6">
                                Grade A Organic
                              </div>
                            </div>
                          </div>
                          <div className="d-flex align-items-center gap-3">
                            <i
                              className="bi bi-shield-check text-success"
                              style={{ fontSize: "2.5rem" }}
                            ></i>
                            <div>
                              <div className="fw-bold fs-4">Compliance</div>
                              <div className="text-muted fs-6">
                                Fully Compliant
                              </div>
                            </div>
                          </div>
                        </div>
                      </Col>
                    </Row>

                    {/* Stepper */}
                    <div className={styles.progressContainer + " mt-5 pt-5"}>
                      <div className={styles.progressLine}></div>
                      {stages.map((stage) => {
                        const status = getStageStatus(stage.key);
                        return (
                          <div key={stage.key} className={styles.stageWrapper}>
                            <div
                              className={`${styles.stageCircle} ${status === "Completed" ? styles.completedStage : status === "Active" ? styles.activeStage : ""}`}
                            >
                              <i className={`bi bi-${stage.icon}`}></i>
                            </div>
                            <div className={styles.stageLabel + " fw-bold"}>
                              {stage.label}
                            </div>
                            <div
                              className={`${styles.statusText} small ${status === "Completed" ? "text-success" : status === "Active" ? "text-primary" : "text-muted"}`}
                            >
                              {status}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Logistics Actions */}
                    {userRole === "DISTRIBUTOR" &&
                      traceData?.status === "QUALITY_CERTIFIED" && (
                        <div className="mt-5 text-center">
                          <Button
                            variant="primary"
                            onClick={handleInitiateShipment}
                            className="px-5 py-2 shadow fw-bold"
                          >
                            <i className="bi bi-truck me-2"></i> Mark as
                            Received for Transit
                          </Button>
                        </div>
                      )}
                    {userRole === "RETAILER" &&
                      traceData?.status === "ARRIVED_AT_WAREHOUSE" && (
                        <div className="mt-5 text-center">
                          <Button
                            variant="success"
                            onClick={handleLogDelivery}
                            className="px-5 py-2 shadow fw-bold"
                          >
                            <i className="bi bi-shop me-2"></i> Confirm Stock
                            Arrival
                          </Button>
                        </div>
                      )}
                  </Card>

                  {/* Vertical Journey Timeline */}
                  <Card className={styles.mainCard + " p-4"}>
                    <h6 className="fw-bold mb-4 text-muted text-uppercase small">
                      Journey Timeline
                    </h6>
                    <div className={styles.timeline}>
                      {history.map((item, idx) => (
                        <div key={idx} className={styles.timelineItem}>
                          <div className={styles.timelineIcon}>
                            <i className="bi bi-check2"></i>
                          </div>
                          <div className="flex-grow-1 ms-4">
                            <div className="d-flex justify-content-between align-items-start">
                              <div className="pb-3">
                                <h5 className="fw-bold mb-1">
                                  {item.status.replace(/_/g, " ")}
                                </h5>
                                <p className="text-muted mb-0">
                                  {item.description ||
                                    "Activity recorded in supply chain."}
                                </p>
                              </div>
                              <div className="text-end">
                                <div className="fw-bold text-dark">
                                  {new Date(item.date).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    },
                                  )}
                                </div>
                                <div className="text-muted small">
                                  {new Date(item.date).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </>
              )}
            </Container>
            <Footer />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ConsumerDashboard;
