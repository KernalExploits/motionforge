'use client';
import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

/**
 * Controlled presentation only. Parent owns routing, loading, title and focus.
 * Keep keyboard focus outside the exiting panel until its replacement is rendered.
 */
export function MotionView({ viewKey, children, onExitComplete }) {
  const reduced = useReducedMotion();
  const initial = reduced ? false : { opacity: 0, y: 6 };
  const exit = reduced ? { opacity: 1, transition: {duration: 0} } : { opacity: 0, y: -4 };
  return <AnimatePresence initial={false} mode="wait" onExitComplete={onExitComplete}>
    <motion.section key={viewKey} initial={initial} animate={{opacity:1,y:0}} exit={exit}
      transition={{duration:reduced ? 0 : .18,ease:'easeOut'}}>
      {children}
    </motion.section>
  </AnimatePresence>;
}
