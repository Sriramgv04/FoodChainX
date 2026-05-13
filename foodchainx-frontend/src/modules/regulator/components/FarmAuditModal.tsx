import React, { useState, useRef } from "react";
import { Modal, Form, Button, Row, Col } from "react-bootstrap";
import regulatoryService, {
  ComplianceResult,
  ComplianceType,
} from "../../../api/regulatoryService";
import { useNotifications } from "../../../context/NotificationContext";

interface AuditModalProps {
  show: boolean;
  onHide: () => void;
  farm: { id: string; farmName: string; farmerId?: string } | null;
  onSuccess: () => void;
}

const FarmAuditModal: React.FC<AuditModalProps> = ({
  show,
  onHide,
  farm,
  onSuccess,
}) => {
  const { addNotification, notifyUser } = useNotifications();
  const [notes, setNotes] = useState("Completed successfully.");
  const [result, setResult] = useState<ComplianceResult>(
    ComplianceResult.PASSED,
  );
  const [severity, setSeverity] = useState("low");
  const [comments, setComments] = useState("Farm meets safety standards");
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

  const handleAuditSubmit = async () => {
    if (!farm || submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);
    try {
      const storedUser = localStorage.getItem("user");
      const userEmail = localStorage.getItem("userEmail");
      const userObj = storedUser ? JSON.parse(storedUser) : null;

      let inspectorId = userObj?.userId || userObj?.uid || userObj?.id;

      if (!inspectorId && userEmail) {
        console.log("ID missing in storage, rescuing via email...");
        const idRes = await regulatoryService.getRegulatorIdByEmail(userEmail);
        inspectorId = idRes.data;
      }

      if (!inspectorId) {
        addNotification({ type: 'error', title: 'Session Error', message: 'Regulator ID not found. Please log out and log back in.' });
        setLoading(false);
        return;
      }

      // 1. Create the Audit Container
      const auditResponse = await regulatoryService.createAudit(
        `Manual Review for ${farm.farmName}`,
        inspectorId,
      );
      const auditId = auditResponse.data.auditId;

      // 2. Finalize with all the attributes from your JSON example
      await regulatoryService.finalizeAudit(auditId, {
        entityId: farm.id,
        type: ComplianceType.FARMER,
        result: result,
        notes: notes,
        metadata: {
          inspector: userEmail || userObj?.email || "regulator@foodchainx.com",
          severity: severity,
          comments: comments,
        },
      });

      const isPassed = result === ComplianceResult.PASSED;

      // 3. Notify the farmer via the backend notification system
      if (farm.farmerId) {
        notifyUser(farm.farmerId, {
          title: isPassed ? 'Farm Approved' : 'Farm Rejected',
          message: isPassed
            ? `Your farm "${farm.farmName}" has been certified and approved. You can now log harvest batches.`
            : `Your farm "${farm.farmName}" did not pass the compliance audit. Please review the inspector notes.`,
          type: isPassed ? 'success' : 'error',
        });
      }

      addNotification({ type: 'success', title: 'Audit Submitted', message: `${farm.farmName} has been ${isPassed ? 'approved' : 'rejected'}.` });
      onSuccess();
      onHide();
    } catch (error) {
      console.error("Audit workflow failed", error);
      addNotification({ type: 'error', title: 'Submission Failed', message: 'Check if the Audit and Farm services are online.' });
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Compliance Audit: {farm?.farmName}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Audit Result</Form.Label>
                <Form.Select
                  value={result}
                  onChange={(e) =>
                    setResult(e.target.value as ComplianceResult)
                  }
                >
                  <option value={ComplianceResult.PASSED}>
                    PASSED - Approve Farm
                  </option>
                  <option value={ComplianceResult.FAILED}>
                    FAILED - Reject Farm
                  </option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Severity Level</Form.Label>
                <Form.Select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Summary Notes</Form.Label>
            <Form.Control
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Detailed Inspector Comments (Metadata)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancel
        </Button>
        <Button
          variant="success"
          onClick={handleAuditSubmit}
          disabled={loading}
        >
          {loading ? "Processing..." : "Submit Audit & Update Status"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default FarmAuditModal;
