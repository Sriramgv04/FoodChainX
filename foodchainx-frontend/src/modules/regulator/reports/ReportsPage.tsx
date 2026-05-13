import React, { useState, useEffect } from "react";
import { Container, Spinner } from "react-bootstrap";
import CustomNavbar from "../../../components/layouts/customnavbar/CustomNavbar";
import RegulatorSidebar from "../../../components/layouts/regulatorsidebar/RegulatorSidebar";
import { Footer } from "../../../components/common/footer";
import regulatorService from "../../../api/regulatoryService";
import styles from "../RegulatorDashboard.module.css";
import { motion } from "framer-motion";

interface ReportItem {
  id: string;
  name: string;
  icon: string;
}

const ReportsPage: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const reportsData = await regulatorService.getReports();
      setReports(reportsData || []);
    } catch (e) {
      console.warn("Failed loading reports data", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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
                <h2 className="fw-bold m-0 text-dark">Reports</h2>
                <p className="text-muted mb-0 mt-1">
                  View compliance and audit reports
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

            {/* Reports List */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionTitle}>
                <i
                  className="bi bi-bar-chart-fill"
                  style={{ color: "var(--fcx-sage-green)" }}
                ></i>{" "}
                Reports
              </div>
              <ul className={styles.reportList}>
                {reports.length === 0 && (
                  <li className="text-muted small ps-2">
                    No reports available.
                  </li>
                )}
                {reports.map((report) => (
                  <li key={report.id} className={styles.reportItem}>
                    <div className={styles.reportLeft}>
                      <div className={styles.reportIconWrap}>
                        <i className={`bi ${report.icon}`} />
                      </div>
                      <span className={styles.reportName}>{report.name}</span>
                    </div>
                    <button className={styles.viewBtn}>
                      View <i className="bi bi-chevron-right" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
          <Footer />
        </motion.div>
      </div>
    </div>
  );
};

export default ReportsPage;
