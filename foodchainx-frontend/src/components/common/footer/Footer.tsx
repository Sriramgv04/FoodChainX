import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <Container>
        <Row className="gy-4">
          {/* Brand Column */}
          <Col lg={4} md={6}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="bg-sage-badge rounded p-1 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                <i className="bi bi-shield-check text-white"></i>
              </div>
              <span className={styles.brandText}>FoodChainX</span>
            </div>
            <p className={styles.description}>
              Ensuring food safety, quality, and compliance across the global farm-to-table supply chain.
            </p>
          </Col>

          {/* Quick Links */}
          <Col lg={2} md={6}>
            <h6 className={styles.title}>Ecosystem</h6>
            <ul className={styles.list}>
              <li><Link to="/production">Farm Production</Link></li>
              <li><Link to="/logistics">Logistics</Link></li>
              <li><Link to="/retail">Retail Inventory</Link></li>
            </ul>
          </Col>

          {/* Support Links */}
          <Col lg={2} md={6}>
            <h6 className={styles.title}>Support</h6>
            <ul className={styles.list}>
              <li><a href="#about">About Us</a></li>
              <li><a href="#contact">Contact Us</a></li>
              <li><a href="#compliance">Compliance & Audit</a></li>
            </ul>
          </Col>

          {/* Contact Info */}
          <Col lg={4} md={6}>
            <h6 className={styles.title}>Contact</h6>
            <p className={styles.contactItem}>
              <i className="bi bi-envelope-at me-2 text-sage"></i> support@foodchainx.com
            </p>
            <div className="d-flex gap-3 mt-3">
              <i className={`${styles.socialIcon} bi bi-linkedin`}></i>
              <i className={`${styles.socialIcon} bi bi-twitter-x`}></i>
              <i className={`${styles.socialIcon} bi bi-github`}></i>
            </div>
          </Col>
        </Row>

        <hr className={styles.divider} />

        <div className={styles.bottomBar}>
          <p className="mb-0">© {currentYear} FoodChainX. All rights reserved.</p>
          <div className="d-flex gap-4">
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Service</a>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;