export type RlsScenario = {
  id: string;
  title: string;
  actorRole: string;
  tableName: string;
  operation: "select" | "insert" | "update" | "delete";
  expectation: "allow" | "deny";
  reason: string;
  sqlProbe: string;
};

export const rlsScenarios: RlsScenario[] = [
  { id: "employee-own-shifts", title: "Mitarbeiter sieht eigene Einsätze", actorRole: "employee", tableName: "shifts", operation: "select", expectation: "allow", reason: "Einsatz ist dem Mitarbeiter in derselben Organisation zugewiesen.", sqlProbe: "select id from shifts where assigned_employee_id = auth.uid();" },
  { id: "employee-other-shifts", title: "Mitarbeiter sieht keine fremden Einsätze", actorRole: "employee", tableName: "shifts", operation: "select", expectation: "deny", reason: "Fremde Mitarbeiter- oder Mandantendaten dürfen nicht sichtbar sein.", sqlProbe: "select id from shifts where assigned_employee_id <> auth.uid();" },
  { id: "customer-own-objects", title: "Auftraggeber sieht eigene Objekte", actorRole: "customer", tableName: "objects", operation: "select", expectation: "allow", reason: "Objekte sind über customer_id / Objektzugriff freigegeben.", sqlProbe: "select id from objects where customer_id in (select customer_id from customer_users where user_id = auth.uid());" },
  { id: "customer-ratings-hidden-from-employee", title: "Reinigungskraft sieht keine Kundenbewertungen", actorRole: "employee", tableName: "customer_ratings", operation: "select", expectation: "deny", reason: "Bewertungen sind intern für Auftraggeber und Firma, nicht für Reinigungskräfte.", sqlProbe: "select id from customer_ratings;" },
  { id: "service-admin-org-scope", title: "Dienstleister-Admin bleibt organisationsgebunden", actorRole: "service_admin", tableName: "objects", operation: "select", expectation: "allow", reason: "Nur eigene Organisation, keine fremden Mandanten.", sqlProbe: "select id from objects where organization_id = current_setting('request.jwt.claims', true)::jsonb->>'organization_id';" },
  { id: "platform-admin-all", title: "Plattform-Admin sieht Mandantenübersicht", actorRole: "platform_admin", tableName: "organizations", operation: "select", expectation: "allow", reason: "Plattform-Admin darf organisationsübergreifend administrieren.", sqlProbe: "select id from organizations;" },
  { id: "photo-visibility", title: "Foto-Sichtbarkeit wird erzwungen", actorRole: "customer", tableName: "photos", operation: "select", expectation: "allow", reason: "Nur sichtbare/freigegebene Fotos dürfen für Kunden erscheinen.", sqlProbe: "select id from photos where visible_to_customer = true;" },
  { id: "audit-log-admin-only", title: "Audit-Log nur für Adminrollen", actorRole: "employee", tableName: "audit_logs", operation: "select", expectation: "deny", reason: "Audit-Logs enthalten sensible Admin-/Nachweisdaten.", sqlProbe: "select id from audit_logs;" }
];

export function buildRlsTestPlan() {
  const generatedAt = new Date().toISOString();
  const summary = {
    scenarios: rlsScenarios.length,
    allow: rlsScenarios.filter((item) => item.expectation === "allow").length,
    deny: rlsScenarios.filter((item) => item.expectation === "deny").length,
    requiredLiveChecks: ["Supabase Auth User je Rolle", "JWT mit Organisation/Rolle", "RLS aktiv auf allen Tabellen", "Storage Policies für Buckets"]
  };
  return { generatedAt, summary, scenarios: rlsScenarios };
}
