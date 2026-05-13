import React from 'react';
import { Container, Form } from 'react-bootstrap';
import CustomNavbar from "../../components/layouts/customnavbar/CustomNavbar";
import Footer from "../../components/common/footer/Footer"; // 1. Ensure Footer is imported
import InputField from "../../components/common/inputfield/InputField";
import Button from "../../components/common/button/Button";
import styles from "./Contact.module.css";

export const ContactUs = () => (
  <div className={styles.pageWrapper}>
    <CustomNavbar />
    
    <Container className={styles.contactLayout}>
      {/* Left Side: Info */}
      <div className={styles.infoColumn}>
        <h1 className="fw-bold mb-4">Let's talk supply chain</h1>
        <p className="text-muted mb-5">Have questions about FoodChainX? Our team is ready to assist you with integration, compliance, or general inquiries.</p>
        
        <div className={styles.contactItem}>
          <div className={styles.iconBox}><i className="bi bi-envelope"></i></div>
          <div><h6 className="mb-0 fw-bold">Email Us</h6><small>support@foodchainx.com</small></div>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className={styles.formColumn}>
        <h4 className="fw-bold mb-4">Send a message</h4>
        <Form>
          <InputField label="Name" placeholder="John Doe" />
          <InputField label="Email Address" placeholder="name@example.com" />
          <Form.Group className="mb-4">
            <Form.Label className="small fw-bold text-muted">MESSAGE</Form.Label>
            <Form.Control as="textarea" rows={4} className="rounded-3 border-light bg-light" />
          </Form.Group>
          <Button label="Send Message" className="w-100 py-3" />
        </Form>
      </div>
    </Container>

    {/* 2. Place Footer here to sit at the bottom of pageWrapper */}
    <Footer />
  </div>
);