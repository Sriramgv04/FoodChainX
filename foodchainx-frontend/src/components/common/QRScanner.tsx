import React, { useEffect } from "react";
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { useNavigate } from "react-router-dom";

const QRScanner: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Configuration for a cleaner UI
    const config = {
      fps: 15,
      qrbox: { width: 250, height: 250 },
      aspectRatio: 1.0,
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      // This helps suppress some of the extra UI buttons in newer versions
      showTorchButtonIfSupported: true,
    };

    const scanner = new Html5QrcodeScanner("reader", config, false);

    const onScanSuccess = (decodedText: string) => {
      console.log("Scan Result Raw:", decodedText);

      let finalId = "";

      // 1. Handle URL input
      if (decodedText.includes("batchId=")) {
        try {
          const url = new URL(decodedText);
          const rawParam = url.searchParams.get("batchId") || "";

          // 2. Check if the parameter is a JSON string (like in your console log)
          if (rawParam.startsWith("{")) {
            const parsed = JSON.parse(rawParam);
            finalId = parsed.trackingAlias || parsed.batchId || rawParam;
          } else {
            finalId = rawParam;
          }
        } catch (e) {
          // Manual fallback split if URL parsing fails
          const part = decodedText.split("batchId=")[1];
          finalId = part ? part.split("&")[0] : decodedText;
        }
      }
      // 3. Handle direct Alias or direct UUID
      else {
        finalId = decodedText.trim();
      }

      if (finalId) {
        // Strip any lingering quotes from the ID extraction
        const cleanId = finalId.replace(/['"]+/g, "");

        scanner
          .clear()
          .then(() => {
            // Force navigation to localhost route
            navigate(`/track?batchId=${cleanId}`);
          })
          .catch((err) => console.error("Failed to clear scanner", err));
      }
    };

    const onScanFailure = (error: string) => {
      // We usually ignore failures to keep the camera loop running smoothly
    };

    scanner.render(onScanSuccess, onScanFailure);

    return () => {
      // Cleanup on component unmount
      scanner.clear().catch((err) => console.error("Cleanup failed", err));
    };
  }, [navigate]);

  return (
    <div className="d-flex flex-column align-items-center justify-content-center h-100 w-100">
      <div
        id="reader"
        style={{
          width: "100%",
          borderRadius: "15px",
          overflow: "hidden",
          border: "none", // Removed border to match your screenshot better
          backgroundColor: "#000",
        }}
      ></div>
      <div className="mt-3 text-white-50 x-small text-center fw-light">
        Scan or Upload the FoodChainX QR code
      </div>

      {/* CSS Override to hide the "Choose Another" button and internal library text */}
      <style>{`
        #reader__dashboard_section_csr button {
          background-color: #6c757d !important;
          border: none !important;
          color: white !important;
          padding: 8px 16px !important;
          border-radius: 5px !important;
          font-size: 0.8rem !important;
        }
        #reader img {
          max-width: 100px !important;
          margin: 10px auto !important;
        }
        /* Hide the specific "Choose Another" link if clear() isn't fast enough */
        #reader__dashboard_section_csr span {
           display: block;
           margin-top: 10px;
        }
      `}</style>
    </div>
  );
};

export default QRScanner;
