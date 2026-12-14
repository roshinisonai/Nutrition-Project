import { motion, HTMLMotionProps } from 'framer-motion';

type CardProps = HTMLMotionProps<'section'>;

export function Card({ className = '', ...props }: CardProps) {
  return (
    <motion.section
      className={`panel ${className}`.trim()}
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      {...props}
    />
  );
}
