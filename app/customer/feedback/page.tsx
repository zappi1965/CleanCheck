import { DashboardShell, customerNav } from "@/components/app-shell";
import { FeedbackCenterPage } from "@/components/pilot-experience";
export default function Page() { return <DashboardShell title="Feedback" subtitle="Rückfragen, Fehler und Verbesserungen direkt melden." nav={customerNav} active="/customer/feedback"><FeedbackCenterPage audience="customer" /></DashboardShell>; }
