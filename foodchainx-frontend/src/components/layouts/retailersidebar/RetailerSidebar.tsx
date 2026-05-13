import React from 'react';
import { NavLink } from 'react-router-dom';
import styles from './RetailerSidebar.module.css';

interface RetailerSidebarProps {
  isCollapsed: boolean;
}

const RetailerSidebar: React.FC<RetailerSidebarProps> = ({ isCollapsed }) => {
  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
      <div className={styles.sidebarHeader}>
        <i className="bi bi-shop text-sage" style={{ fontSize: '1.4rem', color: 'var(--fcx-sage-green)' }}></i>
        {!isCollapsed && <span className={styles.brandLabel}>Retailer Portal</span>}
      </div>

      <nav className={styles.navMenu}>
        <div className={styles.navGroup}>
          {!isCollapsed && <span className={styles.groupLabel}>Overview</span>}
          <NavLink
            to="/retailer/dashboard"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
          >
            <i className="bi bi-grid-1x2-fill"></i>
            <span>Dashboard</span>
          </NavLink>
        </div>

        <div className={styles.navGroup}>
          {!isCollapsed && <span className={styles.groupLabel}>Modules</span>}
          <NavLink
            to="/retailer/inventory"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
          >
            <i className="bi bi-boxes"></i>
            <span>Inventory</span>
          </NavLink>

          <NavLink
            to="/retailer/sales"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
          >
            <i className="bi bi-cart-check-fill"></i>
            <span>Sales Orders</span>
          </NavLink>
        </div>

      </nav>
    </aside>
  );
};

export default RetailerSidebar;
