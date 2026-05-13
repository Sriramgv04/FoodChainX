import React from 'react';
import { NavLink } from 'react-router-dom';
import styles from './FarmerSidebar.module.css';

interface FarmerSidebarProps {
  isCollapsed: boolean;
}

const FarmerSidebar: React.FC<FarmerSidebarProps> = ({ isCollapsed }) => {
  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
      <div className={styles.sidebarHeader}>
        {/* Changed icon to represent farming */}
        <i className="bi bi-tree-fill text-sage" style={{ fontSize: '1.4rem', color: 'var(--fcx-sage-green)' }}></i>
        {!isCollapsed && <span className={styles.brandLabel}>Farmer Portal</span>}
      </div>

      <nav className={styles.navMenu}>
        <div className={styles.navGroup}>
          {!isCollapsed && <span className={styles.groupLabel}>Overview</span>}
          <NavLink
            to="/farmer/dashboard"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
          >
            <i className="bi bi-grid-1x2-fill"></i>
            <span>Dashboard</span>
          </NavLink>
        </div>

        <div className={styles.navGroup}>
          {!isCollapsed && <span className={styles.groupLabel}>Management</span>}
          <NavLink
            to="/farmer/farms"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
          >
            <i className="bi bi-geo-alt-fill"></i>
            <span>My Farms</span>
          </NavLink>

          <NavLink
            to="/farmer/production"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
          >
            <i className="bi bi-moisture"></i>
            <span>Harvest Logs</span>
          </NavLink>
        </div>

        <div className={styles.navGroup}>
          {!isCollapsed && <span className={styles.groupLabel}>Quality</span>}
          <NavLink
            to="/farmer/compliance"
            className={({ isActive }) => isActive ? `${styles.navItem} ${styles.active}` : styles.navItem}
          >
            <i className="bi bi-journal-check"></i>
            <span>Certifications</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  );
};

export default FarmerSidebar;