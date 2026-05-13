import React from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import CustomNavbar from "../../components/layouts/customnavbar/CustomNavbar";
import Footer from "../../components/common/footer/Footer";
import styles from "./About.module.css";


export const AboutUs = () => (
  <div className={styles.pageWrapper}>
    <CustomNavbar />
    <main className={styles.mainContent}>
      <Container className={styles.aboutCard}>
        <div className="text-center mb-5">
            <div className={styles.highlightText}>Empowering Transparency</div>
            <p className="text-muted fs-5">Building the future of trust in food.</p>
        </div>
        <p className="text-muted leading-relaxed">FoodChainX leverages immutable blockchain technology to bridge the trust gap...</p>
        {/* Add a simple icon grid here to show features */}
        <Row className="mt-5 text-center">
            <Col md={4}><i className="bi bi-shield-check fs-2 text-sage"></i><h5>Secure</h5></Col>
            <Col md={4}><i className="bi bi-globe fs-2 text-sage"></i><h5>Global</h5></Col>
            <Col md={4}><i className="bi bi-graph-up fs-2 text-sage"></i><h5>Traceable</h5></Col>
        </Row>
    </Container>
    </main>
    <Footer />
  </div>
);