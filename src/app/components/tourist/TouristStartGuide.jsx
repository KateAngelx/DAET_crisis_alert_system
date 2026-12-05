"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, ShieldAlert, Siren } from "lucide-react";
import { WelcomeTour } from "@/app/components/WelcomeTour";
import { useAuthStore } from "@/app/store/crisisStore";
import { getActiveSession } from "@/lib/authSession";
import { notifyRewardEarned } from "@/lib/rewardFeedback";

const SKIP_PREFIX = "connect-daet-start-guide-skipped:";

/** Three steps only: the things a new tourist must know. The rest is in How to Use. */
const STEPS = [
  {
    icon: ShieldAlert,
    title: "Check Alerts first",
    where: "Open Alerts: the coloured bar at the top tells you if Daet is safe.",
    detail: "Green means no active alerts. Red means a critical alert: tap it to see what to do. On Home, \"Alerts for you\" lists the ones that are serious or on your tour route.",
  },
  {
    icon: Siren,
    title: "Something happened? Tap Report",
    where: "Use Report a problem, or the red Emergency button at the bottom right.",
    detail: "If someone is in danger, call 911 first. Your reports and the replies from the Tourism Office are under Reports.",
  },
  {
    icon: Bell,
    title: "Turn on SMS alerts in Me",
    where: "Open Me, then Alert settings.",
    detail: "Choose SMS, email or app alerts. Me also has your visit dates, points, feedback and How to Use.",
  },
];

function skipKey(userId) {
  return `${SKIP_PREFIX}${userId}`;
}

export function TouristStartGuide() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [guideSettled, setGuideSettled] = useState(false);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const onAuthScreen = pathname === "/login"
    || pathname === "/register"
    || pathname.startsWith("/forgot-password")
    || pathname.startsWith("/reset-password");

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "tourist" || !user?.id || onAuthScreen) {
      setOpen(false);
      setGuideSettled(true);
      return undefined;
    }
    if (window.localStorage.getItem(skipKey(user.id)) === "1") {
      setOpen(false);
      setGuideSettled(true);
      return undefined;
    }

    setGuideSettled(false);
    let active = true;
    (async () => {
      try {
        const session = await getActiveSession();
        if (!session?.access_token) return;
        const response = await fetch("/api/tourist/guide-completion", {
          cache: "no-store",
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const result = await response.json().catch(() => ({}));
        if (!active) return;
        if (!response.ok || result.completed) {
          setOpen(false);
          return;
        }
        setStep(0);
        setOpen(true);
      } catch {
        if (active) setOpen(false);
      } finally {
        if (active) setGuideSettled(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticated, onAuthScreen, user?.id, user?.role]);

  useEffect(() => {
    if (!guideSettled) return undefined;
    window.dispatchEvent(new CustomEvent("daet:start-guide", { detail: { open, settled: true } }));
    return undefined;
  }, [guideSettled, open]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  const skip = () => {
    if (user?.id) window.localStorage.setItem(skipKey(user.id), "1");
    setOpen(false);
  };

  const finish = async () => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const session = await getActiveSession();
      if (!session?.access_token) throw new Error("Sign in again to finish the guide.");
      const response = await fetch("/api/tourist/guide-completion", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Unable to save the guide.");
      if (result.status === "awarded" && result.rewardAwarded) {
        notifyRewardEarned(result.pointsAwarded, `tourist-guide-completion:${user.id}`);
      }
      if (user?.id) window.localStorage.setItem(skipKey(user.id), "1");
      setOpen(false);
    } catch (finishError) {
      setError(finishError.message || "Unable to save the guide.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <WelcomeTour
      theme="tourist"
      greeting={`Welcome${user?.name ? `, ${String(user.name).split(" ")[0]}` : ""}`}
      steps={STEPS}
      step={step}
      onStep={setStep}
      onSkip={skip}
      onFinish={finish}
      finishing={saving}
      error={error}
      titleId="start-guide-title"
    />
  );
}
