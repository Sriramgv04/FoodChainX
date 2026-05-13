import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Card, Button, Spinner } from "react-bootstrap";
import api from "../../api/axiosInstance";

interface QRGeneratorProps {
  batchId: string;
}

const BatchQRGenerator: React.FC<QRGeneratorProps> = ({ batchId }) => {
  const [payload, setPayload] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchPayload = async () => {
      try {
        // Calls your ConsumerPortalController @GetMapping("/qr/{batchId}")
        const response = await api.get(`/api/consumer/qr/${batchId}`);
        setPayload(response.data);
      } catch (error) {
        console.error("Failed to fetch QR payload", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPayload();
  }, [batchId]);

  const downloadQR = () => {
    const svg = document.getElementById("batch-qr") as HTMLElement;
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `Batch_QR_${batchId}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      };
      img.src = "data:image/svg+xml;base64," + btoa(svgData);
    }
  };

  if (loading) return <Spinner animation="border" variant="success" />;

  return (
    <Card className="text-center p-3 shadow-sm border-0">
      <div className="mb-3 d-flex justify-content-center">
        <QRCodeSVG
          id="batch-qr"
          value={payload}
          size={200}
          level={"H"} // High error correction for better physical scanning
          includeMargin={true}
        />
      </div>
      <Card.Text className="mt-2 mb-3">
        <span className="badge bg-light text-dark border p-2">
          Tracking ID: {batchId.substring(0, 8)}...
        </span>
      </Card.Text>
      <Button variant="success" className="w-100" onClick={downloadQR}>
        <i className="bi bi-download me-2"></i> Download Label
      </Button>
    </Card>
  );
};

export default BatchQRGenerator;
