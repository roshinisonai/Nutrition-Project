import { navigation, navGlyph, PageKey } from '../types';
import { motion } from 'framer-motion';

type SidebarProps = {
  page: PageKey;
  name: string;
  onNavigate: (page: PageKey) => void;
};

export function Sidebar({ page, name, onNavigate }: SidebarProps) {
  return (
    <motion.aside
      className="sidebar"
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.38, ease: 'easeOut' }}
    >
      <button className="brand-wrap" onClick={() => onNavigate('Home')} aria-label="NutriAgent home">
        <span className="brand-mark">N</span>
        <span className="brand-copy"><span className="eyebrow">YOUR AI NUTRITION COACH</span><strong>NutriAgent</strong></span>
      </button>
      <nav className="nav" aria-label="Main navigation">
        {navigation.map((section) => (
          <div className="nav-section" key={section.group}>
            <span className="nav-label">{section.group}</span>
            {section.pages.map((item) => (
              <motion.button
                key={item}
                className={page === item ? 'nav-item active' : 'nav-item'}
                onClick={() => onNavigate(item)}
                aria-current={page === item ? 'page' : undefined}
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              >
                {page === item && <motion.span className="nav-active-indicator" layoutId="sidebar-active-item" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="nav-glyph" aria-hidden="true">{navGlyph(item)}</span>{item}
                {item === 'Reviews' && <span className="nav-badge">3</span>}
              </motion.button>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="mini-card">
          <span className="mini-icon">✦</span>
          <p className="eyebrow">WEEKLY MOMENTUM</p>
          <h3>12 day streak</h3>
          <span>You’re building something good.</span>
        </div>
        <button className="user-mini" onClick={() => onNavigate('Profile')}>
          <span className="avatar">{name.slice(0, 1).toUpperCase()}</span>
          <span><strong>{name}</strong><small>Personal account</small></span>
          <span className="user-more">···</span>
        </button>
      </div>
    </motion.aside>
  );
}
