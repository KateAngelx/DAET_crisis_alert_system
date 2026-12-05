import Link from "next/link";
import { BarChart3, FileWarning, History, LifeBuoy, Radio, Route, Settings, ShieldAlert, Siren, UserSearch, Users } from "lucide-react";
import { DashboardPageHeader } from "@/app/components/dashboard/DashboardPageHeader";
import { AdminPanel } from "@/app/components/admin/AdminPanel";
import { HowToGuide } from "@/app/components/HowToGuide";

export const metadata = { title: "How to Use — Admin | CONNECT-DAET" };

const SECTIONS = [
  {
    icon: ShieldAlert,
    title: "Start on the Dashboard",
    summary: "See what needs action first.",
    steps: [
      "Needs action lists what to do first: missing tourists not acknowledged, escalated reports, new reports, help requests waiting, and alerts whose texts failed.",
      "Red rows are the most urgent.",
    ],
    href: "/admin",
    action: "Open Dashboard",
  },
  {
    icon: Radio,
    title: "Send an alert",
    tone: "danger",
    summary: "Warn tourists, guides and staff about a danger in Daet.",
    steps: [
      "Tap Send alert. Pick the type and severity, write what happened and what people should do.",
      "Severity: Critical reaches everyone on every channel, even if they turned a channel off. Use it only when lives are at risk.",
      "Targeting: send to everyone, to tourists in Daet now, to those near a map pin, or to tour groups at a named place.",
      "Tick Ask for check-in when you need to know who is safe. Replies appear on the alert.",
      "You don't get your own alert by app, SMS or email; other administrators still do.",
    ],
    href: "/crisis/command",
    action: "Open Alerts",
  },
  {
    icon: BarChart3,
    title: "Check who got the alert",
    summary: "The delivery report shows who was reached.",
    steps: [
      "Open the alert, then Delivery report: who opened it, who got the SMS or email, and who replied.",
      "Resend reminds only the people who have not opened or answered.",
    ],
    href: "/crisis/command",
    action: "Open Alerts",
  },
  {
    icon: FileWarning,
    title: "Handle reports",
    summary: "Move each report through its status and talk with the reporter.",
    steps: [
      "Open Reports, review each new report and set its status. The reporter is told each time.",
      "Use the chat inside a report to talk with the tourist and their guide.",
    ],
    href: "/admin/incidents",
    action: "Open incident reports",
  },
  {
    icon: UserSearch,
    title: "Missing persons",
    summary: "Follow every active search until the person is safe.",
    steps: [
      "Under Tourists → Missing persons, review active searches and acknowledge after you contact the reporter.",
    ],
    href: "/admin/missing-persons",
    action: "Open Missing persons",
  },
  {
    icon: LifeBuoy,
    title: "Assign help requests",
    summary: "Pick a guide for each tourist who asked for one.",
    steps: [
      "Every active guide is told when a tourist asks for a guide. Guides who can help tap I'm available; only you see who did.",
      "Open Help requests and pick a guide. The list puts guides who said they're available first, then guides free now, then whoever had the fewest help requests in the last 30 days.",
      "The guide accepts or declines; you see the result there.",
    ],
    href: "/admin/guide-assistance",
    action: "Open Help requests",
  },
  {
    icon: Siren,
    title: "Guide emergencies",
    summary: "Urgent reports from guides in the field.",
    steps: [
      "Under Guides → Guide emergencies, review urgent reports submitted by guides in the field.",
      "These are separate from crisis alerts and tourist incident reports.",
    ],
    href: "/admin/guide-emergencies",
    action: "Open Guide emergencies",
  },
  {
    icon: Route,
    title: "Publish roads and hazards",
    summary: "Tell travellers which roads to use and which places to avoid.",
    steps: ["Open Roads & Hazards. Routes are roads (open, caution, closed, detour); Area Hazards are places to avoid."],
    href: "/crisis/roads",
    action: "Open Roads & Hazards",
  },
  {
    icon: Settings,
    title: "Set up escalation",
    summary: "Make sure urgent cases are never missed.",
    steps: [
      "Escalation: if nobody acknowledges an urgent report or missing tourist in time, all admins are alerted again by SMS and in the app, then once more after twice that time.",
      "Set the waiting time in Settings, Escalation. Nothing is sent outside the Tourism Office.",
    ],
    href: "/admin/settings",
    action: "Open Settings",
  },
  {
    icon: Users,
    title: "People and records",
    summary: "Accounts, history and feedback.",
    steps: [
      "People lists tourist and staff accounts. Guide monitoring lives under Guides in the sidebar.",
      "History has the archive, the activity log, and tourist feedback.",
    ],
    href: "/admin/users",
    action: "Open People",
  },
];

export default function AdminHowToUsePage() {
  return (
    <>
      <DashboardPageHeader
        title="How to Use"
        description="Ten short steps for the Tourism Office. Tap a step to jump to it; each one has a button that takes you there."
        action={
          <Link href="/admin/settings" className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[11px] font-black uppercase tracking-widest text-zinc-700 hover:bg-zinc-50">
            Back to Settings
          </Link>
        }
      />
      <AdminPanel title="Admin steps">
        <HowToGuide sections={SECTIONS} accent="blue" />
        <p className="mt-4 flex items-center gap-2 text-xs font-medium text-zinc-500">
          <History size={14} /> Old links (Command Center, Activity Log, Guide Monitoring, Crisis Feedback) still work; they open as tabs.
        </p>
      </AdminPanel>
    </>
  );
}
