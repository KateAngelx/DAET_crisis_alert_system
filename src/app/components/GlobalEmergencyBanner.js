"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuthStore, useCrisisStore } from "../store/crisisStore";
import { useNotificationStore } from "../store/notificationStore";
import { Phone, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCriticalArrival, pickCriticalPopupAlert } from "@/lib/notificationCategory";
import { isNotificationSoundUnlocked, startCriticalAlarm, unlockNotificationSound } from "@/lib/notificationSound";

const CLOSED_KEY = "connect-daet:closed-critical-alerts";
const SEEN_KEY = "connect-daet:seen-critical-alerts";
/** The pop-up and its siren last 15 seconds unless the person closes it sooner. */
const POPUP_MS = 15000;

function readIds(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

function saveIds(key, ids) {
  try {
    sessionStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Private mode: the pop-up just shows again after a reload.
  }
}

function addId(list, id) {
  return list.includes(id) ? list : [...list, id];
}

/**
 * Critical alerts open in the middle of every public page with a siren and long vibration,
 * for guests and signed-in users alike. It stays 15 seconds (or until closed). If it closed by
 * itself, a small red button stays until the alert is resolved; once the person taps
 * "I've seen it" or "What to do", the red button goes away too.
 */
export function GlobalEmergencyBanner() {
  const pathname = usePathname();
  const { alerts, isSubscribed, fetchAlerts } = useCrisisStore();
  const { user } = useAuthStore();
  const { latestArrival } = useNotificationStore();
  const [closedIds, setClosedIds] = useState([]);
  const [seenIds, setSeenIds] = useState([]);
  const stopAlarmRef = useRef(null);
  const alarmHadSoundRef = useRef(false);

  // Load alerts (and live updates) on pages that don't load them themselves, e.g. Contact or Profile.
  useEffect(() => {
    if (!isSubscribed) fetchAlerts();
  }, [isSubscribed, fetchAlerts]);

  useEffect(() => {
    setClosedIds(readIds(CLOSED_KEY));
    setSeenIds(readIds(SEEN_KEY));
    // The signed-in notification pop-up reports "I've seen it" here too.
    const onSeen = (event) => {
      const id = event.detail?.alertId;
      if (!id) return;
      setSeenIds((prev) => {
        const next = addId(prev, id);
        saveIds(SEEN_KEY, next);
        return next;
      });
    };
    window.addEventListener("critical-alert-seen", onSeen);
    return () => window.removeEventListener("critical-alert-seen", onSeen);
  }, []);

  const criticalAlerts = alerts.filter(
    (a) => a.severity === "Critical" && a.status === "Active" && a.is_public !== false
  );
  // The newest Critical alert the person has not marked as seen; drives the small red button.
  const latestAlert = criticalAlerts.find((a) => !seenIds.includes(a.id));
  const popupAlert = pickCriticalPopupAlert(alerts, [...closedIds, ...seenIds]);

  // A signed-in tourist or guide may already see the same alert in the notification pop-up.
  const arrivalPopupOpen = Boolean(latestArrival && isCriticalArrival(latestArrival, user?.role));

  // Admin shells: /admin, /crisis/command, /crisis/roads, /crisis/hazards
  const isAdminPage =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/crisis/command") ||
    pathname.startsWith("/crisis/roads") ||
    pathname.startsWith("/crisis/hazards") ||
    pathname.includes("/admin");
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const hidden = !latestAlert || isAdminPage || isAuthPage;
  const showPopup = !hidden && Boolean(popupAlert) && !arrivalPopupOpen;
  const popupId = showPopup ? popupAlert.id : null;

  const close = (id, { seen = false } = {}) => {
    stopAlarmRef.current?.();
    stopAlarmRef.current = null;
    setClosedIds((prev) => {
      const next = addId(prev, id);
      saveIds(CLOSED_KEY, next);
      return next;
    });
    if (seen) {
      setSeenIds((prev) => {
        const next = addId(prev, id);
        saveIds(SEEN_KEY, next);
        return next;
      });
    }
  };

  // When the notification pop-up already shows this alert, don't open a second one after it.
  useEffect(() => {
    if (arrivalPopupOpen && popupAlert) close(popupAlert.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrivalPopupOpen, popupAlert?.id]);

  // Siren + long vibration while the pop-up is open. Browsers only allow sound after the
  // person has touched the page once, so the first tap outside the buttons starts it.
  useEffect(() => {
    if (!popupId) return undefined;
    alarmHadSoundRef.current = isNotificationSoundUnlocked();
    const openedAt = Date.now();
    stopAlarmRef.current = startCriticalAlarm({ durationMs: POPUP_MS });
    // Closes by itself after 15 seconds; the small red button stays because it was not marked seen.
    const autoClose = setTimeout(() => close(popupId), POPUP_MS);

    const onFirstTouch = (event) => {
      unlockNotificationSound();
      if (alarmHadSoundRef.current) return;
      if (event.target instanceof Element && event.target.closest("[data-critical-action]")) return;
      alarmHadSoundRef.current = true;
      // Give the audio context a moment to resume after unlocking.
      setTimeout(() => {
        stopAlarmRef.current?.();
        const left = Math.max(1000, POPUP_MS - (Date.now() - openedAt));
        stopAlarmRef.current = startCriticalAlarm({ durationMs: left });
      }, 50);
    };
    window.addEventListener("pointerdown", onFirstTouch);
    return () => {
      clearTimeout(autoClose);
      window.removeEventListener("pointerdown", onFirstTouch);
      stopAlarmRef.current?.();
      stopAlarmRef.current = null;
    };
  }, [popupId]);

  if (hidden) return null;

  const more = criticalAlerts.length > 1 ? ` (+${criticalAlerts.length - 1} more)` : "";

  if (!showPopup) {
    if (arrivalPopupOpen) return null;
    return (
      <Link
        href="/crisis"
        className="fixed top-[80px] right-4 z-[9999] flex items-center gap-2 rounded-full bg-red-600 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white shadow-2xl ring-2 ring-red-300 hover:bg-red-700"
        aria-label={`Critical alert active: ${latestAlert.title}. Open Alerts`}
      >
        <ShieldAlert size={14} className="animate-pulse" /> Critical alert{more}
      </Link>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-red-950/70 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="critical-popup-title"
        aria-describedby="critical-popup-message"
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl ring-4 ring-red-500 animate-in zoom-in-95 duration-200"
      >
        <div className="flex items-center gap-3 bg-red-600 px-5 py-4 text-white">
          <ShieldAlert size={28} className="shrink-0 animate-pulse" />
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-red-100">Critical alert{more}</p>
            <h2 id="critical-popup-title" className="text-lg font-black leading-tight">{popupAlert.title}</h2>
            <p className="mt-0.5 text-xs font-semibold text-red-100">
              {popupAlert.type} · {popupAlert.location}
            </p>
          </div>
        </div>
        <div className="space-y-4 px-5 py-5">
          <p id="critical-popup-message" className="max-h-40 overflow-y-auto text-sm font-medium leading-relaxed text-zinc-800">
            {popupAlert.message}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Link
              href={`/crisis?alert=${popupAlert.id}`}
              data-critical-action
              onClick={() => close(popupAlert.id, { seen: true })}
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-red-600 px-4 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700"
            >
              What to do
            </Link>
            <a
              href="tel:911"
              data-critical-action
              onClick={() => stopAlarmRef.current?.()}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-red-200 px-4 text-xs font-black uppercase tracking-widest text-red-700 hover:bg-red-50"
            >
              <Phone size={14} /> Call 911
            </a>
          </div>
          <button
            type="button"
            data-critical-action
            onClick={() => close(popupAlert.id, { seen: true })}
            className="w-full rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-widest text-zinc-500 hover:bg-zinc-100"
          >
            I&apos;ve seen it
          </button>
        </div>
      </div>
    </div>
  );
}
