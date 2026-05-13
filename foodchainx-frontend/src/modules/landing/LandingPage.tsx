import { motion, type Variants } from "framer-motion";
import { useNavigate } from "react-router-dom"; // Added for routing
import Button from "../../components/common/button/Button";
import CustomNavbar from "../../components/layouts/customnavbar/CustomNavbar";
import styles from "./LandingPage.module.css";
import { Footer } from "../../components/common/footer";

const LandingPage = () => {
  const navigate = useNavigate(); // Hook to trigger navigation

  const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const featureVariants: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.15, duration: 0.8, ease: "easeOut" }
    })
  };

  const pulseVars: Variants = {
    animate: {
      offsetDistance: ["0%", "100%"],
      opacity: [0, 1, 1, 0],
      transition: { duration: 4, repeat: Infinity, ease: "linear" }
    }
  };

  return (
    <div className={styles.wrapper}>
      {/* 1. Passed isPublic and navigation functions to Navbar */}
      <CustomNavbar /> 

      <section className={styles.hero}>
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <h1 className={styles.mainTitle}>
            The Future of Food is <span>Traceable.</span>
          </h1>
          <p className={styles.subtext}>
            FoodChainX provides transparency and accountability across the farm-to-table supply chain.
          </p>
          <div className="d-flex gap-3 justify-content-center">
            {/* 2. Added navigate logic to buttons */}
            <Button label="Launch Portal" onClick={() => navigate("/login")} />
            <Button label="Register" variant="outline-sage" onClick={() => navigate("/register")} />
          </div>
        </motion.div>
      </section>

      <motion.section 
        className={styles.aboutSection}
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
      >
        <h3>About the Ecosystem</h3>
        <p className="text-muted">
          A web-based platform designed for farmers, distributors, retailers, and regulators to track agricultural products from production to consumption , ensuring quality, compliance, and sustainability.
        </p>
      </motion.section>

      <section className={styles.featuresSection}>
        <div className={styles.pulseContainer}>
          <svg className={styles.pulseSvg} viewBox="0 0 1000 100" preserveAspectRatio="none">
            <path 
              id="pulsePath"
              d="M0,50 L1000,50" 
              stroke="rgba(114, 155, 111, 0.15)" 
              strokeWidth="2" 
              strokeDasharray="12 12"
            />
            <motion.circle
              r="6"
              fill="#729b6f"
              variants={pulseVars}
              animate="animate"
              style={{ offsetPath: "path('M0,50 L1000,50')" }}
            />
          </svg>
        </div>

        <div className={styles.featureGrid}>
          {[
            { icon: "bi-flower1", title: "Farm Production", desc: "Record crop production, quality inspections, and shipment details.", color: "sage" },
            { icon: "bi-truck", title: "Logistics", desc: "Manage logistics, warehouse storage, and delivery schedules.", color: "blue" },
            { icon: "bi-shop", title: "Retail Tracking", desc: "Track inventory, sales, and product origins at the storefront.", color: "gold" },
            { icon: "bi-shield-check", title: "Compliance", desc: "Monitor compliance and audit supply chain records for regulators.", color: "forest" }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={featureVariants}
              className={styles.featureCard}
            >
              <div className={`${styles.iconWrapper} ${styles[feature.color]}`}>
                <i className={`bi ${feature.icon}`}></i>
              </div>
              <h4>{feature.title}</h4>
              <p>{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;