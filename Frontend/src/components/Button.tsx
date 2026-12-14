import { motion, HTMLMotionProps } from 'framer-motion';

type ButtonProps = HTMLMotionProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'link';
};

const buttonClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'primary-btn',
  secondary: 'secondary-btn',
  ghost: 'ghost-btn',
  link: 'link-btn',
};

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return (
    <motion.button
      className={`${buttonClasses[variant]} ${className}`.trim()}
      whileHover={props.disabled ? undefined : { y: -2, scale: 1.015 }}
      whileTap={props.disabled ? undefined : { scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      {...props}
    />
  );
}
