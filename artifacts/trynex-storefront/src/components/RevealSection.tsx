import type { ComponentProps } from "react";
import { motion } from "framer-motion";

// Shared scroll-reveal wrapper for long-form/SEO landing pages. Never wrap
// a hero or any above-the-fold block in this — it should render plainly
// and immediately, matching the pattern already established on Home.tsx.
export function RevealSection({ className, children, ...rest }: ComponentProps<typeof motion.section>) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.section>
  );
}
