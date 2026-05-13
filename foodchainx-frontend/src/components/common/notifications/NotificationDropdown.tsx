
import { useNotifications } from '../../../context/NotificationContext';
import styles from './NotificationDropdown.module.css';

const NotificationDropdown = () => {
  const { notifications, markAsRead, clearAll } = useNotifications();

  return (
    <div className={styles.dropdownMenu}>
      <div className={styles.header}>
        <h6>Notifications</h6>
        <button onClick={clearAll}>Clear All</button>
      </div>
      <div className={styles.list}>
        {notifications.length === 0 ? (
          <p className={styles.empty}>No new updates</p>
        ) : (
          notifications.map(n => (
            <div 
              key={n.id} 
              className={`${styles.item} ${!n.isRead ? styles.unread : ''}`}
              onClick={() => markAsRead(n.id)}
            >
              <div className={`${styles.typeBadge} ${styles[n.type]}`} />
              <div className={styles.content}>
                <strong>{n.title}</strong>
                <p>{n.message}</p>
                <span>{n.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationDropdown;