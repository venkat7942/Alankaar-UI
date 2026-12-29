"use client";
import { useEffect } from "react";
import { startEffects } from "./motion";
/** Starts the motions of `motion.ts` for the pages of the shop. */
export default function Effects() {
  useEffect(() => startEffects(), []);
  return null;
}
