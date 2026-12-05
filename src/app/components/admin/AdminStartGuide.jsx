"use client";

import React, { useState } from "react";
import { FileWarning, LayoutDashboard, Radio } from "lucide-react";
import { WelcomeTour } from "@/app/components/WelcomeTour";
import { useAuthStore } from "@/app/store/crisisStore";
import { useHydrated } from "@/lib/useHydrated";

const doneKey = (userId) => `connect-daet:admin-welcome-done:${userId}`;

/** Three steps for a new Tourism Office account. The rest is on the admin How to Use page. */
const STEPS = [
  {
    icon: LayoutDashboard,
    title: "Start on the Dashboard",
    where: "Open Dashboard first. Needs action lists what to do now.",
    detail: "Missing tourists not yet acknowledged, escalated reports, new reports, help requests waiting, and alerts whose texts failed all show here.",
  },
  {
    icon: Radio,
    title: "Send an alert",
    where: "Open Alerts and tap Send alert.",
    detail: "Pick the type and severity, say what happened and what to do, and choose who gets it. Use Critical only when lives are at risk: it reaches everyone on every channel. Open an alert's Delivery report to see who got it.",
  },
  {
    icon: FileWarning,
    title: "Handle reports and help requests",
    where: "Open Incident reports, then Help requests.",
    detail: "Move each report to its next status and chat with the reporter. For help requests, guides who said they're available are listed first; pick one and they accept or decline.",
  },
];

function readDone(userId) {
  try {
    return window.localStorage.getItem(doneKey(userId)) === "1";
  } catch {
    return true;
  }
}

export function AdminStartGuide() {
  const { user } = useAuthStore();
  const hydrated = useHydrated();
  const [step, setStep] = useState(0);
  const [closedFor, setClosedFor] = useState(null);

  if (!hydrated || user?.role !== "admin" || !user?.id) return null;
  if (closedFor === user.id || readDone(user.id)) return null;

  const close = () => {
    try {
      window.localStorage.setItem(doneKey(user.id), "1");
    } catch {
      // Private mode: it shows again next time, which is fine.
    }
    setClosedFor(user.id);
  };

  return (
    <WelcomeTour
      theme="admin"
      greeting="Welcome to the Tourism Office dashboard"
      steps={STEPS}
      step={step}
      onStep={setStep}
      onSkip={close}
      onFinish={close}
      titleId="admin-welcome-title"
    />
  );
}
