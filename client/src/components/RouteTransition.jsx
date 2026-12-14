import { AnimatePresence, motion } from 'framer-motion';
import { prefersReducedMotion } from '../lib/media.js';
import { SUITE_EASE } from '../lib/tokens.js';

export default function RouteTransition({ routeKey, children }) {
  const reduced = prefersReducedMotion();

  if (reduced) {
    return <div>{children}</div>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div key={routeKey} className="relative">
        <motion.div
          aria-hidden="true"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          exit={{ scaleY: 1 }}
          transition={{ duration: 0.5, ease: SUITE_EASE }}
          style={{ transformOrigin: 'top' }}
          className="pointer-events-none fixed inset-0 z-40 bg-suite-bg"
        />
        <motion.div
          initial={{ opacity: 0.92 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.92 }}
          transition={{ duration: 0.35, ease: SUITE_EASE }}
        >
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
