import { DashboardShell, adminNav } from "@/components/app-shell";
import { BranchProfilesPage } from "@/components/value-features";
export default function Page() { return <DashboardShell title="Branchenprofile" subtitle="Expansion auf Hausmeister, Ferienwohnung, Handwerk" nav={adminNav} active="/admin/branch-profiles"><BranchProfilesPage /></DashboardShell>; }
