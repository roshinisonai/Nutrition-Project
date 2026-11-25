import { Button } from './Button';
import { NotificationItem, PageKey } from '../types';

type NavbarProps = {
  page: PageKey;
  darkMode: boolean;
  notificationsOpen: boolean;
  notifications: NotificationItem[];
  waterGlasses: number;
  onToggleTheme: () => void;
  onToggleNotifications: () => void;
  onSetNotificationsRead: (read: boolean) => void;
  onCloseNotifications: () => void;
  onNavigate: (page: PageKey) => void;
};

export function Navbar({
  page,
  darkMode,
  notificationsOpen,
  notifications,
  waterGlasses,
  onToggleTheme,
  onToggleNotifications,
  onSetNotificationsRead,
  onCloseNotifications,
  onNavigate,
}: NavbarProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb"><span>Workspace</span><span className="crumb-separator">/</span><strong>{page}</strong></div>
      <div className="topbar-actions">
        <span className="today-date">Tuesday, October 6</span>
        <button
          className="icon-button theme-toggle"
          type="button"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={onToggleTheme}
        >
          {darkMode ? '☀' : '☾'}
        </button>
        <div className="notification-wrap">
          <button className="icon-button notification-button" type="button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={onToggleNotifications}>
            ♧{notifications.some((item) => !item.read) && <span className="notification-dot" />}
          </button>
          {notificationsOpen && <section className="notification-panel panel" aria-label="Notifications">
            <div className="notification-panel-heading">
              <strong>Notifications</strong>
              <div>
                <button type="button" className="link-btn" onClick={() => onSetNotificationsRead(false)}>Mark unread</button>
                <button type="button" className="link-btn" onClick={onCloseNotifications}>Close</button>
              </div>
            </div>
            {notifications.map((item) => (
              <article className="notification-item" key={item.title}>
                <strong>{item.title}</strong>
                <p>{item.title === 'Hydration check-in' ? `You have logged ${waterGlasses} of 8 glasses today.` : item.detail}</p>
              </article>
            ))}
          </section>}
        </div>
        {page === 'Home'
          ? <Button variant="secondary" onClick={() => onNavigate('Login')}>Sign in</Button>
          : <Button variant="primary" onClick={() => onNavigate('Food log')}><span>＋</span> Log a meal</Button>}
      </div>
    </header>
  );
}
