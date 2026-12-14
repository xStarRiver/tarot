"use client";

import { MotionConfig } from "framer-motion";

// Honour the device's Reduce Motion setting in every framer-motion animation:
// slides, zooms and springs are dropped, opacity fades stay.
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
