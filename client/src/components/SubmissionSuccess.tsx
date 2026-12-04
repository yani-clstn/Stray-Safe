"use client";

// client/src/components/SubmissionSuccess.tsx
// Animated "submitted" confirmation. Uses Framer Motion (already in the stack);
// if your project imports from "motion/react" instead, change the import below.
import { motion, useReducedMotion } from "framer-motion";

type SubmissionSuccessProps = {
  title?: string;
  message?: string;
  onReset?: () => void;
  resetLabel?: string;
};

export function SubmissionSuccess({
  title = "Submitted!",
  message = "Thank you for helping our campus strays. Your pledge has been received.",
  onReset,
  resetLabel = "Submit another",
}: SubmissionSuccessProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={reduce ? false : { opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="flex flex-col items-center gap-4 rounded-3xl border border-[#C2D198] bg-[#FFFFEA] p-8 text-center text-[#243024] shadow-sm"
    >
      <div className="relative flex h-20 w-20 items-center justify-center">
        {!reduce && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full bg-[#C2D198]"
            initial={{ scale: 0.6, opacity: 0.7 }}
            animate={{ scale: 1.7, opacity: 0 }}
            transition={{
              duration: 1.1,
              ease: "easeOut",
              repeat: Infinity,
              repeatDelay: 0.2,
            }}
          />
        )}
        <motion.svg
          viewBox="0 0 52 52"
          aria-hidden
          className="relative z-10 h-20 w-20"
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
        >
          <circle cx="26" cy="26" r="24" fill="#608460" />
          <motion.path
            d="M15 27 l8 8 l14 -16"
            fill="none"
            stroke="#FFFFEA"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.25, duration: 0.45, ease: "easeOut" }}
          />
        </motion.svg>
      </div>

      <motion.h2
        className="text-2xl font-bold"
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        {title}
      </motion.h2>
      <motion.p
        className="max-w-sm text-sm text-[#4F5E4F]"
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        {message}
      </motion.p>

      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-2 rounded-full bg-[#608460] px-5 py-2 text-sm font-semibold text-[#FFFFEA] transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#608460] focus-visible:ring-offset-2"
        >
          {resetLabel}
        </button>
      )}
    </motion.div>
  );
}