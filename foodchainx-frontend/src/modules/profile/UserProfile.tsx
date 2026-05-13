import React, { useState } from "react";
import { Container, Row, Col, Card, Form, Modal } from "react-bootstrap";
import { motion } from "framer-motion";
import CustomNavbar from "../../components/layouts/customnavbar/CustomNavbar";
import Footer from "../../components/common/footer/Footer";
import Button from "../../components/common/button/Button";
import InputField from "../../components/common/inputfield/InputField";
import StatusBadge from "../../components/common/statusbadge/StatusBadge";
import styles from "./Profile.module.css";

const UserProfile: React.FC = () => {
  const storedUser = JSON.parse(localStorage.getItem("user") || '{"name":"User", "role":"GUEST"}');
  const storedEmail = localStorage.getItem("userEmail") || "user@foodchainx.com";
  
  const [user, setUser] = useState({
    name: storedUser.name,
    email: storedEmail,
    role: storedUser.role,
    phone: "+91 9876543210",
    joined: "January 15, 2026",
    avatar: null as string | null,
  });

  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({ ...user });

  const initials = user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().substring(0, 2);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => setUser((prev) => ({ ...prev, avatar: event.target?.result as string }));
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSaveChanges = () => {
    setUser(editFormData);
    localStorage.setItem("user", JSON.stringify({ name: editFormData.name, role: editFormData.role }));
    setShowEditModal(false);
  };

  return (
    <div className={styles.pageWrapper}>
      <CustomNavbar />
      <main className={styles.mainContent}>
        <Container className="py-5">
          <Row className="g-4">
            <Col lg={4}>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
                <Card className={styles.profileCard + " text-center"}>
                  <div className={styles.avatarWrapper}>
                    {user.avatar ? <img src={user.avatar} alt="Profile" className={styles.avatarImage} /> : <div className={styles.avatarInitials}>{initials}</div>}
                    <Form.Label htmlFor="avatarUpload" className={styles.uploadBadge}><i className="bi bi-camera-fill"></i></Form.Label>
                    <Form.Control type="file" id="avatarUpload" accept="image/*" onChange={handleImageChange} className="d-none" />
                  </div>
                  <h4 className="fw-bold mb-1">{user.name}</h4>
                  <p className="text-muted mb-3">{user.email}</p>
                  <StatusBadge status={user.role} />
                  <hr className="my-4" />
                  <div className="d-grid gap-2">
                    <Button label="Edit Profile" onClick={() => setShowEditModal(true)} />
                    <Button label="Change Password" variant="outline-sage" />
                  </div>
                </Card>
              </motion.div>
            </Col>

            <Col lg={8}>
              <motion.div className={styles.rightColumnContainer} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
                <Card className={styles.profileCard}>
                  <h5 className="fw-bold mb-4"><i className="bi bi-person-lines-fill me-2 text-sage"></i>Personal Details</h5>
                  <Row className="mb-4"><Col sm={4} className="text-muted fw-bold small uppercase-label">Full Name</Col><Col sm={8} className="fw-bold text-dark">{user.name}</Col></Row>
                  <Row className="mb-4"><Col sm={4} className="text-muted fw-bold small uppercase-label">Email Address</Col><Col sm={8} className="text-primary">{user.email}</Col></Row>
                  <Row className="mb-4"><Col sm={4} className="text-muted fw-bold small uppercase-label">Phone Number</Col><Col sm={8}>{user.phone}</Col></Row>
                  <Row><Col sm={4} className="text-muted fw-bold small uppercase-label">Joined</Col><Col sm={8}>{user.joined}</Col></Row>
                </Card>

                <Card className={styles.profileCard}>
                  <h5 className="fw-bold mb-4"><i className="bi bi-gear me-2 text-sage"></i>Account Preferences</h5>
                  <Row className="align-items-center mb-3"><Col sm={8}><h6 className="mb-1 fw-bold">Email Notifications</h6><p className="text-muted small mb-0">Receive updates on your tracked shipments.</p></Col><Col sm={4} className="text-sm-end"><Form.Check type="switch" defaultChecked /></Col></Row>
                  <hr />
                  <Row className="align-items-center"><Col sm={8}><h6 className="mb-1 fw-bold">Data Privacy</h6><p className="text-muted small mb-0">Allow researchers to view anonymized supply chain data.</p></Col><Col sm={4} className="text-sm-end"><Form.Check type="switch" /></Col></Row>
                </Card>
              </motion.div>
            </Col>
          </Row>
        </Container>
      </main>
      <Footer />

      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton className="border-0 px-4 pt-4"><Modal.Title className="fw-bold">Edit Profile</Modal.Title></Modal.Header>
        <Modal.Body className="px-4">
          <InputField label="Full Name" value={editFormData.name} onChange={(e: any) => setEditFormData({...editFormData, name: e.target.value})} />
          <InputField label="Email Address" value={editFormData.email} disabled />
          <small className="text-muted mb-3 d-block">Email cannot be changed.</small>
          <InputField label="Phone Number" value={editFormData.phone} onChange={(e: any) => setEditFormData({...editFormData, phone: e.target.value})} />
        </Modal.Body>
        <Modal.Footer className="border-0 px-4 pb-4">
          <Button label="Cancel" onClick={() => setShowEditModal(false)} variant="outline-sage" />
          <Button label="Save Changes" onClick={handleSaveChanges} />
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UserProfile;