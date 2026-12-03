// components/game/FeedbackToaster.tsx
"use client";
import { useEffect } from "react";
import { useGame } from "@/game/GameContext";
import type { FeedbackType } from "@/game/type";
import { type BannerTone, showBanner } from "./FeedbackBanner";

const TONE: Record<FeedbackType, BannerTone> = { success: "success", error: "danger", wrong: "danger", info: "info" };

/**
 * Splits a reducer message into a short banner title + detail.
 *   error:   "Access denied" + the message
 *   info:    "New clue: Sticky note"           → "New clue" + "Sticky note"
 *   success: "The drawer clicks open. You found…" → first sentence + the rest
 *   wrong:   "Incorrect. The lock vents…"         → "Incorrect." + the rest
 */
function toBanner(type: FeedbackType, message: string): { title: string; detail?: string } {
  if (type === "error") return { title: "Access denied", detail: message };
  if (type === "info") {
    const colon = message.indexOf(":");
    if (colon > 0 && colon < 40) return { title: message.slice(0, colon), detail: message.slice(colon + 1).trim() };
    return { title: message };
  }
  const end = message.search(/[.!]\s/);
  if (end > 0) return { title: message.slice(0, end + 1), detail: message.slice(end + 2) };
  return { title: message };
}

/** The reducer must stay pure, so it only STORES the message. This shows it as a banner. */
export function FeedbackToaster() {
  const { state } = useGame();
  const feedback = state.feedback;

  useEffect(() => {
    if (!feedback) return;
    const { title, detail } = toBanner(feedback.type, feedback.message);
    showBanner(TONE[feedback.type], title, detail);
    // Only run when a NEW message arrives (new id).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback?.id]);

  return null; // renders nothing
}
