import React, { useState, useEffect } from "react";
import { Navbar, Container, Nav, NavDropdown } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import Button from "../../common/button/Button";
import styles from "./CustomNavbar.module.css";
import { useNotifications } from "../../../context/NotificationContext";
import NotificationDropdown from "../../common/notifications/NotificationDropdown";

interface CustomNavbarProps {
  onToggleSidebar?: () => void;
}

const CustomNavbar: React.FC<CustomNavbarProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const { unreadCount } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [user, setUser] = useState({ name: "User", role: "GUEST", initials: "U" });
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));

  const updateAuthState = () => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        const fullName = userObj.name || "User";
        const nameParts = fullName.trim().split(" ");
        const initials = nameParts.length > 1
          ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
          : fullName.substring(0, 2).toUpperCase();
        
        setUser({ name: fullName, role: userObj.role || "GUEST", initials: initials });
      } catch (e) {
        console.error("Parse error", e);
      }
    }
  };

  useEffect(() => {
    updateAuthState();
    window.addEventListener("auth-change", updateAuthState);
    return () => window.removeEventListener("auth-change", updateAuthState);
  }, []);

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    isLoggedIn ? navigate("/home") : navigate("/");
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    window.dispatchEvent(new Event("auth-change"));
    navigate("/login");
  };

  return (
    <Navbar expand="lg" className={`${styles.navbar} border-bottom sticky-top shadow-sm`}>
      <Container fluid className="px-3 px-lg-4">
        {/* Toggle + Brand */}
        <div className="d-flex align-items-center">
          {isLoggedIn && onToggleSidebar && (
            <div className={styles.hamburger} onClick={onToggleSidebar}>
              <i className="bi bi-list"></i>
            </div>
          )}
          <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2 m-0">
            <div className="bg-sage-badge rounded p-1" style={{ width: "32px", height: "32px" }}>
              <i className="bi bi-shield-check text-white"></i>
            </div>
            <span className={styles.brandText}>FoodChainX</span>
          </Navbar.Brand>
        </div>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="mx-auto my-2 my-lg-0">
            <Nav.Link onClick={handleHomeClick} className={styles.navLink} style={{ cursor: 'pointer' }}>Home</Nav.Link>
            <Nav.Link as={Link} to="/about" className={styles.navLink}>About Us</Nav.Link>
            <Nav.Link as={Link} to="/contact" className={styles.navLink}>Contact Us</Nav.Link>
          </Nav>

          <Nav className="d-flex align-items-lg-center">
            {!isLoggedIn ? (
              <div className="d-flex gap-2 mt-2 mt-lg-0">
                <Button label="Sign In" variant="outline-sage" onClick={() => navigate("/login")} />
                <Button label="Register" onClick={() => navigate("/register")} />
              </div>
            ) : (
              <div className="d-flex align-items-center gap-3">
                <div className={styles.notifWrapper}>
                  <button className={styles.iconBtn} onClick={() => setShowNotifications(!showNotifications)}>
                    <i className="bi bi-bell"></i>
                    {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
                  </button>
                  {showNotifications && (
                    <>
                      <div className={styles.overlay} onClick={() => setShowNotifications(false)} />
                      <NotificationDropdown />
                    </>
                  )}
                </div>

                <NavDropdown
                  title={
                    <div className="d-inline-flex align-items-center gap-2">
                      <div className={styles.userAvatar}>{user.initials}</div>
                      <div className="d-none d-xl-flex flex-column align-items-start leading-tight">
                        <span className={styles.userName}>{user.name}</span>
                        <small className="text-muted" style={{ fontSize: "0.65rem" }}>{user.role}</small>
                      </div>
                    </div>
                  }
                  id="user-dropdown"
                  align="end"
                >
                  <NavDropdown.Item as={Link} to="/profile">Profile</NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={handleLogout} className="text-danger">Logout</NavDropdown.Item>
                </NavDropdown>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default CustomNavbar;