import { DashboardShell, adminNav } from "@/components/app-shell";
import { UxReviewPage } from "@/components/final-polish";
export default function Page() { return <DashboardShell title="UX-Review" subtitle="Optik, Abstaende, Klickbarkeit und Ablaufklarheit" nav={adminNav} active="/admin/ux-review"><UxReviewPage /></DashboardShell>; }
