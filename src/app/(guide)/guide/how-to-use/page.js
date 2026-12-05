import Link from "next/link";
import { BellRing, ClipboardCheck, Compass, FileText, History, LifeBuoy, Siren, Users } from "lucide-react";
import { HowToGuide } from "@/app/components/HowToGuide";
import { GuidePageHeader } from "@/app/components/guide/GuidePageHeader";
import { GuidePanel } from "@/app/components/guide/GuidePanel";

export const metadata = { title: "How to Use — Guide | CONNECT-DAET" };

const SECTIONS = [
  {
    icon: BellRing,
    title: "Start on Today",
    summary: "Your home page. It shows what to do first.",
    steps: [
      "Needs you now lists what to do first: help requests waiting for you, missing tourists, tourists not checked in during an alert, and tours past their end date.",
      "The coloured bar at the top tells you if Daet is safe right now.",
    ],
    href: "/guide",
    action: "Open Today",
  },
  {
    icon: Compass,
    title: "Make a tour group",
    summary: "A group is your tourists, the route and the dates.",
    steps: [
      "Open Groups and tap New tour group. Add the route, dates and meeting place.",
      "Tour dates can be today or later, never a past day. You get a reminder 1 hour before and when the planned end time passes.",
    ],
    href: "/guide/groups",
    action: "Open Groups",
  },
  {
    icon: Users,
    title: "Invite tourists",
    summary: "Tourists join only after they accept your invite.",
    steps: [
      "In Groups, open the Tourists & invites tab and find the tourist by name.",
      "They join your group after they accept. Their phone is shown to you only then.",
    ],
    href: "/guide/tourists",
    action: "Open Tourists & invites",
  },
  {
    icon: LifeBuoy,
    title: "Help tourists who need a guide",
    summary: "Say you're available, then answer when the office picks you.",
    steps: [
      "When a tourist asks for a guide, you get a notice. Open Help requests and tap I'm available if you can help. Only the Tourism Office sees your answer.",
      "When the office picks you, the request shows in Help requests and on Today. Accept or decline it. The tourist sees your phone after you accept.",
    ],
    href: "/guide/assistance",
    action: "Open Help requests",
  },
  {
    icon: ClipboardCheck,
    title: "Check in your tourists during an alert",
    summary: "Tell the office who is safe.",
    steps: [
      "Some alerts ask everyone to check in. Open Alerts and mark each tourist: safe, evacuated, needs help or missing.",
      "Needs help and missing go straight to the Tourism Office.",
    ],
    href: "/guide/crisis",
    action: "Open Alerts",
  },
  {
    icon: Siren,
    title: "In an emergency",
    tone: "danger",
    summary: "Call 911 first if anyone is in danger.",
    steps: [
      "Tap the red Emergency button at the bottom right. Call 911 first if anyone is in danger.",
      "Use Emergency Report on Today for urgent office alerts. After you submit, open Today and scroll to Your recent emergency reports for status and Office update notes.",
      "Report a problem in Reports is for non-emergency follow-up you can track with the office.",
    ],
    href: "/guide/reports",
    action: "Open Reports",
  },
  {
    icon: History,
    title: "Finish a tour",
    summary: "Close the tour once everyone is back safely.",
    steps: ["When the group is back safely, mark the tour done in Groups.", "Finished tours, closed reports and past alerts are in Past tours under More."],
    href: "/guide/history",
    action: "Open Past tours",
  },
];

export default function GuideHowToUsePage() {
  return (
    <>
      <GuidePageHeader title="How to Use" description="Seven short steps for guides. Tap a step to jump to it; each one has a button that takes you there." />
      <GuidePanel title="Guide steps">
        <HowToGuide sections={SECTIONS} accent="purple" />
        <p className="mt-4 flex items-center gap-2 text-xs font-medium text-zinc-500">
          <FileText size={14} /> More questions? See the <Link href="/faq" className="font-bold text-blue-600 hover:underline">FAQs</Link>.
        </p>
      </GuidePanel>
    </>
  );
}
