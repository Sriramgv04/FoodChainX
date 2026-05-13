import React from 'react';
import { NavLink } from 'react-router-dom';
import styles from './RegulatorSidebar.module.css';

interface RegulatorSidebarProps {
  isCollapsed: boolean;
}

const RegulatorSidebar: React.FC<RegulatorSidebarProps> = ({ isCollapsed }) => {
  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
      {/* Brand */}
      <div className={styles.brand}>
        <i className="bi bi-shield-check"></i>
        {!isCollapsed && <span>Regulator Portal</span>}
      </div>

      <nav className={styles.navMenu}>
        {/* Overview */}
        <div className={styles.navGroup}>
          <span className={styles.navGroupLabel}>Overview</span>
          <NavLink
            to="/regulator/dashboard"
            end
            className={({ isActive }) =>
              isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
            }
          >
            <i className="bi bi-grid-1x2-fill"></i>
            <span>Dashboard</span>
          </NavLink>
        </div>

        {/* Compliance */}
        <div className={styles.navGroup}>
          <span className={styles.navGroupLabel}>Compliance</span>
          <NavLink
            to="/regulator/approvals"
            className={({ isActive }) =>
              isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
            }
          >
            <i className="bi bi-clipboard2-check-fill"></i>
            <span>Farm Approvals</span>
          </NavLink>

          <NavLink
            to="/regulator/quality"
            className={({ isActive }) =>
              isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
            }
          >
            <i className="bi bi-patch-check-fill"></i>
            <span>Quality Review</span>
          </NavLink>

          <NavLink
            to="/regulator/reports"
            className={({ isActive }) =>
              isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
            }
          >
            <i className="bi bi-bar-chart-fill"></i>
            <span>Reports</span>
          </NavLink>

          <NavLink
            to="/regulator/alerts"
            className={({ isActive }) =>
              isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
            }
          >
            <i className="bi bi-exclamation-triangle-fill"></i>
            <span>Alerts</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  );
};

export default RegulatorSidebar;
