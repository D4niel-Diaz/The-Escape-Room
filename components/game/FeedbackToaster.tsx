// components/game/FeedbackToaster.tsx
"use client";
import { useEffect } from "react";
import { toast } from "sonner";
import { useGame } from "@/game/GameContext";

/** The reducer must stay pure, so it only STORES the message. This shows it. */
export function FeedbackToaster() {
  const { state } = useGame();
  const feedback = state.feedback;

  useEffect(() => {
    if (!feedback) return;
    toast[feedback.type](feedback.message); // toast.success / toast.error / toast.info
    // Only run when a NEW message arrives (new id).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback?.id]);

  return null; // renders nothing
}
