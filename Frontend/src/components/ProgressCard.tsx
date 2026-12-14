import { motion } from 'framer-motion';

type ProgressCardProps = {
  label: string;
  value: string;
  unit: string;
  caption: string;
  tone: string;
  symbol: string;
  progress: number;
};

export function ProgressCard({ label, value, unit, caption, tone, symbol, progress }: ProgressCardProps) {
  const safeProgress = Math.max(0, Math.min(progress, 100));
  return (
    <motion.article
      className={`stat-card ${tone}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
    >
      <div className="stat-icon" aria-hidden="true">{symbol}</div>
      <div className="stat-details">
        <p>{label}</p>
        <h3>{value}<small>{unit}</small></h3>
        <span>{caption}</span>
        <div className="stat-progress" role="progressbar" aria-label={label} aria-valuenow={safeProgress} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${safeProgress}%` }} />
        </div>
      </div>
    </motion.article>
  );
}
