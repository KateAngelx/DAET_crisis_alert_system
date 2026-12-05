"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { NotificationItemCard } from "@/app/components/NotificationItemCard";
import { getNotificationHref } from "@/lib/notificationLinks";
import { splitNotificationTabs } from "@/lib/notificationCategory";
import { GuidePageHeader } from "@/app/components/guide/GuidePageHeader";
import { AsyncState, EmptyState } from "@/app/components/ui/AsyncState";
import { NotificationPanelSkeleton, SessionInboxSkeleton } from "@/app/components/ui/Skeletons";
import { useAuthStore } from "@/app/store/crisisStore";
import { useNotificationStore } from "@/app/store/notificationStore";
import { getActiveSession } from "@/lib/authSession";
import { GuideDashboardQuickActions } from "@/app/components/guide/GuideDashboardQuickActions";
import { GuidePanel } from "@/app/components/guide/GuidePanel";
import { ListPager } from "@/app/components/shell/ListPager";

export default function GuideNotificationsPage() {
  const { user } = useAuthStore();
  const { notifications: allNotifications, fetchNotifications, markAsRead, markAllAsRead, dismissNotification, loading, error, clearNotifications } =
    useNotificationStore();
  const [showDismissed, setShowDismissed] = useState(false);
  const dismissedCount = allNotifications.filter((n) => n.dismissed_at).length;
  const [tab, setTab] = useState("alerts");
  const { updates, guideTours } = splitNotificationTabs(allNotifications.filter((n) => !n.dismissed_at));
  const notifications = showDismissed
    ? allNotifications.filter((n) => n.dismissed_at)
    : tab === "guide"
      ? guideTours
      : updates;
  const [sessionChecked, setSessionChecked] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    async function verifyAndLoad() {
      const session = await getActiveSession();
      if (cancelled) return;

      if (!session?.user?.id) {
        clearNotifications();
        setSessionChecked(true);
        return;
      }

      await fetchNotifications(session.user.id);
      setSessionChecked(true);
    }

    verifyAndLoad();

    return () => {
      cancelled = true;
    };
  }, [fetchNotifications, clearNotifications]);

  const getRelatedLink = (n) => getNotificationHref(n, "guide");

  if (!sessionChecked) {
    return (
      <>
        <GuidePageHeader title="Notifications" description="Your updates about alerts, your groups, and reports." />
        <GuidePanel title="Inbox" compact>
          <SessionInboxSkeleton count={4} />
        </GuidePanel>
      </>
    );
  }

  if (!user?.id) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-zinc-500 mb-4">Sign in to view your private notifications.</p>
        <Link href="/login" className="text-blue-600 font-black uppercase text-xs">
          Sign In
        </Link>
      </div>
    );
  }

  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(notifications.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleNotifications = notifications.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <>
      <GuidePageHeader
        title="Notifications"
        description="Your updates about alerts, your groups, and reports."
        action={
          <button
            type="button"
            onClick={() => markAllAsRead(user.id)}
            className="text-[10px] font-black text-blue-600 uppercase hover:underline"
          >
            Mark all read
          </button>
        }
      />

      <GuidePanel
        title={showDismissed ? "Dismissed" : "Inbox"}
        subtitle={`${notifications.length} total`}
        compact
        action={
          dismissedCount || showDismissed ? (
            <button
              type="button"
              onClick={() => {
                setShowDismissed((v) => !v);
                setPage(1);
              }}
              className="text-[10px] font-black text-zinc-600 uppercase hover:underline"
            >
              {showDismissed ? "Back to inbox" : `Dismissed (${dismissedCount})`}
            </button>
          ) : null
        }
      >
        {!showDismissed ? (
          <div className="mb-3 flex gap-2" role="tablist" aria-label="Notification groups">
            {[
              { key: "alerts", label: "Alerts & updates", count: updates.length },
              { key: "guide", label: "Guide & tours", count: guideTours.length },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                onClick={() => {
                  setTab(item.key);
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest ${
                  tab === item.key ? "bg-zinc-900 text-white" : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                {item.label} ({item.count})
              </button>
            ))}
          </div>
        ) : null}
        <AsyncState
          loading={loading}
          error={error}
          isEmpty={!loading && !error && notifications.length === 0}
          onRetry={() => fetchNotifications(user.id)}
          loadingFallback={<NotificationPanelSkeleton count={6} />}
          emptyFallback={
            <EmptyState
              icon={Bell}
              title="No notifications"
              description="You'll see private updates here when alerts are issued or tourists in your groups submit reports."
            />
          }
        >
          <ul className="divide-y divide-zinc-100 border border-zinc-100 rounded-lg overflow-hidden">
            {visibleNotifications.map((n) => (
              <li key={n.id}>
                <NotificationItemCard
                  notification={n}
                  variant="row"
                  relatedLink={getRelatedLink(n)}
                  onMarkRead={markAsRead}
                  onDismiss={dismissNotification}
                />
              </li>
            ))}
          </ul>
          <ListPager page={safePage} pageCount={pageCount} onPage={setPage} />
        </AsyncState>
      </GuidePanel>

      <GuideDashboardQuickActions />
    </>
  );
}
