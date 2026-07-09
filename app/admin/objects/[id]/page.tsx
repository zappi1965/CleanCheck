import { DashboardShell, adminNav } from "@/components/app-shell";
import { ObjectDetailPage } from "@/components/object-detail";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <DashboardShell title="Objektdetails" subtitle="Stammdaten, Bereiche, Checkliste, QR-Code und Einsatzplanung." nav={adminNav} active="/admin/objects">
      <ObjectDetailPage objectId={decodeURIComponent(id)} />
    </DashboardShell>
  );
}
