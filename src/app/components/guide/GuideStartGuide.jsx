"use client";

import React, { useState } from "react";
import { Compass, LayoutDashboard, Siren } from "lucide-react";
import { WelcomeTour } from "@/app/components/WelcomeTour";
import { useAuthStore } from "@/app/store/crisisStore";
import { useHydrated } from "@/lib/useHydrated";

const doneKey = (userId) => `connect-daet:guide-welcome-done:${userId}`;

/** Three steps only. The rest is on the guide's How to Use page. */
const STEPS = [
  {
    icon: LayoutDashboard,
    title: "Today shows what needs you",
    where: "Open Today first, every time.",
    detail: "\"Needs you now\" lists help requests, missing tourists, tourists who have not checked in during an alert, and tours past their end date. When a tourist asks for a guide, open Help requests and tap I'm available if you can help.",
  },
  {
    icon: Compass,
    title: "Groups: make a tour, invite tourists",
    where: "Open Groups, tap New tour group, then invite tourists in the Tourists & invites tab.",
    detail: "Tourists appear in your group after they accept. When the tour ends, mark it done; it moves to Past tours under More.",
  },
  {
    icon: Siren,
    title: "In an emergency",
    where: "Tap the red Emergency button: call 911 first, then report.",
    detail: "When an alert asks for a check-in, open Alerts and mark each of your tourists safe, needs help or missing.",
  },
];

function readDone(userId) {
  try {
    return window.localStorage.getItem(doneKey(userId)) === "1";
  } catch {
    return true;
  }
}

export function GuideStartGuide() {
  const { user } = useAuthStore();
  const hydrated = useHydrated();
  const [step, setStep] = useState(0);
  const [closedFor, setClosedFor] = useState(null);

  if (!hydrated || user?.role !== "guide" || !user?.id) return null;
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
      theme="guide"
      greeting="Welcome to the Guide Portal"
      steps={STEPS}
      step={step}
      onStep={setStep}
      onSkip={close}
      onFinish={close}
      titleId="guide-welcome-title"
    />
  );
}
