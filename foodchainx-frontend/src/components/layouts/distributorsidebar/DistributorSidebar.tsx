import React from 'react';
import { NavLink } from 'react-router-dom';
import styles from './DistributorSidebar.module.css';

interface DistributorSidebarProps {
  isCollapsed: boolean;
}

const DistributorSidebar: React.FC<DistributorSidebarProps> = ({ isCollapsed }) => {
  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
      {/* Brand */}
      <div className={styles.brand}>
        <i className="bi bi-truck"></i>
        {!isCollapsed && <span>Distributor Portal</span>}
      </div>

      <nav className={styles.navMenu}>
        {/* Overview */}
        <div className={styles.navGroup}>
          <span className={styles.navGroupLabel}>Overview</span>
          <NavLink
            to="/distributor/dashboard"
            className={({ isActive }) =>
              isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
            }
          >
            <i className="bi bi-grid-1x2-fill"></i>
            <span>Dashboard</span>
          </NavLink>
        </div>

        {/* Operations */}
        <div className={styles.navGroup}>
          <span className={styles.navGroupLabel}>Operations</span>
            <NavLink
              to="/distributor/shipments" // Ensure this matches your route
              className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
            >
              <i className="bi bi-send-fill"></i>
              <span>Shipments</span>
            </NavLink>

            <NavLink 
              to="/distributor/warehouses" // Ensure this matches your route
              className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
            >
              <i className="bi bi-building"></i>
              <span>Warehouses</span>
            </NavLink>

            <NavLink 
              to="/distributor/deliveries" // Ensure this matches your route
              className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
            >
              <i className="bi bi-box-arrow-right"></i>
              <span>Deliveries</span>
            </NavLink>
        </div>
      </nav>
    </aside>
  );
};

export default DistributorSidebar;
