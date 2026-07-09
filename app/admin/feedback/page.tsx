import { DashboardShell, adminNav } from "@/components/app-shell";
import { FeedbackCenterPage } from "@/components/pilot-experience";
export default function Page() { return <DashboardShell title="Feedback & Support" subtitle="Pilotfeedback direkt sammeln und priorisieren." nav={adminNav} active="/admin/feedback"><FeedbackCenterPage audience="admin" /></DashboardShell>; }
