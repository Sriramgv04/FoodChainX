// App.tsx
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/css/bootstrap.min.css";

// Layouts & Components
import { ProtectedRoute } from "./routes/ProtectedRoute";

// Modules
import { Login } from "./modules/login/Login";
import { Register } from "./modules/login/Register";
import { LandingPage } from "./modules/landing";
import { UserHome } from "./modules/dashboard/UserHome";
import UserProfile from "./modules/profile/UserProfile"; // Import the profile module
import AdminDashboard from "./modules/admin/AdminDashboard";
import FarmerDashboard from "./modules/farm/FarmerDashboard";
import DistributorDashboard from "./modules/distributor/DistributorDashboard";
import RetailerDashboard from "./modules/retailer/RetailerDashboard";
import ConsumerDashboard from "./modules/consumer/ConsumerDashboard";
import RegulatorDashboard from "./modules/regulator/RegulatorDashboard";
import FarmApprovalsPage from "./modules/regulator/approvals/FarmApprovalsPage";
import QualityReviewPage from "./modules/regulator/quality/QualityReviewPage";
import ReportsPage from "./modules/regulator/reports/ReportsPage";
import AlertsPage from "./modules/regulator/alerts/AlertsPage";
import { AboutUs } from "./modules/about/AboutUs";
import { ContactUs } from "./modules/contact/ContactUs";
import WarehouseManagement from "./modules/distributor/warehouses/WarehouseManagement";
import ShipmentManagement from "./modules/distributor/shipments/ShipmentManagement";
import DeliveryManagement from "./modules/distributor/deliveries/DeliveryManagement";
import InventoryManagement from "./modules/retailer/inventory/InventoryManagement";
import SalesManagement from "./modules/retailer/sales/SalesManagement";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/track" element={<ConsumerDashboard />} />

        {/* Authenticated Routes (Accessible by any logged-in user) */}
        <Route
          element={
            <ProtectedRoute
              allowedRoles={[
                "ADMIN",
                "FARMER",
                "DISTRIBUTOR",
                "RETAILER",
                "REGULATOR",
                "CONSUMER",
              ]}
            />
          }
        >
          <Route path="/home" element={<UserHome />} />
          <Route path="/profile" element={<UserProfile />} />{" "}
          {/* ADDED PROFILE ROUTE */}
        </Route>

        {/* Protected Dashboards */}
        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["FARMER"]} />}>
          <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["DISTRIBUTOR"]} />}>
          <Route
            path="/distributor/dashboard"
            element={<DistributorDashboard />}
          />
          {/* ADD THESE LINES */}
          <Route
            path="/distributor/shipments"
            element={<ShipmentManagement />}
          />
          <Route
            path="/distributor/warehouses"
            element={<WarehouseManagement />}
          />
          <Route
            path="/distributor/deliveries"
            element={<DeliveryManagement />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["RETAILER"]} />}>
          <Route path="/retailer/dashboard" element={<RetailerDashboard />} />
          <Route path="/retailer/inventory" element={<InventoryManagement />} />
          <Route path="/retailer/sales" element={<SalesManagement />} />
        </Route>

        <Route
          element={<ProtectedRoute allowedRoles={["REGULATOR", "ADMIN"]} />}
        >
          <Route path="/regulator/dashboard" element={<RegulatorDashboard />} />
          <Route path="/regulator/approvals" element={<FarmApprovalsPage />} />
          <Route path="/regulator/quality" element={<QualityReviewPage />} />
          <Route path="/regulator/reports" element={<ReportsPage />} />
          <Route path="/regulator/alerts" element={<AlertsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
