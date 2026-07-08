import { checklist, customers, serviceObjects, shifts } from "./demo-data";
import type { Checklist, Customer, ServiceObject, Shift } from "./types";
import { readJsonFile, writeJsonFile } from "./server-store";
import { hasSupabaseServer, supabaseRest } from "./supabase-rest";

export type AdminResource = "customers" | "objects" | "employees" | "schedules" | "checklists";
export type ResourceRecord = Record<string, unknown> & { id: string; createdAt?: string; updatedAt?: string };

type ResourceConfig = {
  storeFile: string;
  seed: ResourceRecord[];
  supabaseTable?: string;
  toDb?: (record: ResourceRecord) => Record<string, unknown>;
};

const DEMO_ORG_UUID = "00000000-0000-0000-0000-000000000001";
const DEMO_CUSTOMER_UUID = "10000000-0000-0000-0000-000000000001";

function normalizeCustomer(customer: Customer): ResourceRecord {
  return {
    ...customer,
    company: customer.name,
    contactName: customer.contact,
    status: customer.status,
    createdAt: "2026-07-07T08:00:00+02:00"
  };
}

function normalizeObject(object: ServiceObject): ResourceRecord {
  return {
    ...object,
    gpsRequired: object.gpsRequired ? "Ja" : "Nein",
    signatureRequired: object.signatureRequired ? "Ja" : "Nein",
    qrUrl: `/api/qr/${object.id}`,
    createdAt: "2026-07-07T08:00:00+02:00"
  };
}

function normalizeShift(shift: Shift): ResourceRecord {
  return {
    ...shift,
    name: shift.id === "shift-today" ? "Büro Müller GmbH · Tägliche Büroreinigung" : shift.id,
    recurrence: shift.id === "shift-today" ? "täglich" : "einmalig",
    notifyCustomer: "Ja",
    createdAt: "2026-07-07T08:00:00+02:00"
  };
}

function normalizeChecklist(item: Checklist): ResourceRecord {
  return {
    id: item.id,
    organizationId: item.organizationId,
    objectId: item.objectId,
    name: item.name,
    tasksCount: item.tasks.length,
    photoRules: item.tasks.filter((task) => task.minPhotos > 0 || task.photoMode === "before_after").length,
    frequencies: Array.from(new Set(item.tasks.map((task) => task.frequency))).join(", "),
    tasks: item.tasks,
    createdAt: "2026-07-07T08:00:00+02:00"
  };
}

const employeeSeeds: ResourceRecord[] = [
  { id: "u-employee", name: "Anna Kowalska", email: "anna@saubernord.demo", role: "employee", language: "pl", assignedObjects: "Büro Müller GmbH, Ferienwohnung Seeblick", status: "aktiv", createdAt: "2026-07-07T08:00:00+02:00" },
  { id: "u-lead", name: "Stefan Müller", email: "stefan@saubernord.demo", role: "team_lead", language: "de", assignedObjects: "Wohnanlage Parkblick", status: "aktiv", createdAt: "2026-07-07T08:00:00+02:00" },
  { id: "u-viktor", name: "Viktor Petrenko", email: "viktor@saubernord.demo", role: "employee", language: "uk", assignedObjects: "Praxis Schmidt", status: "eingeladen", createdAt: "2026-07-07T08:00:00+02:00" },
  { id: "u-maria", name: "Maria Schmidt", email: "maria@saubernord.demo", role: "employee", language: "de", assignedObjects: "Treppenhaus Lindenstraße 12", status: "aktiv", createdAt: "2026-07-07T08:00:00+02:00" }
];

const configs: Record<AdminResource, ResourceConfig> = {
  customers: {
    storeFile: "admin-customers.json",
    seed: customers.map(normalizeCustomer),
    supabaseTable: "customers",
    toDb: (record) => ({ organization_id: DEMO_ORG_UUID, external_id: record.id, name: record.name || record.company, contact_name: record.contact || record.contactName, email: record.email, status: String(record.status || "active").replace("aktiv", "active") })
  },
  objects: {
    storeFile: "admin-objects.json",
    seed: serviceObjects.map(normalizeObject),
    supabaseTable: "objects",
    toDb: (record) => ({ organization_id: DEMO_ORG_UUID, customer_id: DEMO_CUSTOMER_UUID, external_id: record.id, name: record.name, address: record.address, type: record.type || "Büro", active: record.active ?? true, qr_code_token: record.qrCodeToken || `cc_${record.id}`, photo_visibility_setting: record.photoVisibilitySetting || "approved_only", gps_required: record.gpsRequired === true || record.gpsRequired === "Ja", signature_required: record.signatureRequired === true || record.signatureRequired === "Ja" })
  },
  employees: {
    storeFile: "admin-employees.json",
    seed: employeeSeeds,
    supabaseTable: "profiles",
    toDb: (record) => ({ external_id: record.id, full_name: record.name, email: record.email, language: record.language || "de" })
  },
  schedules: {
    storeFile: "admin-schedules.json",
    seed: shifts.map(normalizeShift),
    supabaseTable: "shifts",
    toDb: (record) => ({ organization_id: DEMO_ORG_UUID, external_id: record.id, object_id: "20000000-0000-0000-0000-000000000001", assigned_employee_id: "30000000-0000-0000-0000-000000000004", checklist_id: "40000000-0000-0000-0000-000000000001", scheduled_start: record.scheduledStart || new Date().toISOString(), scheduled_end: record.scheduledEnd || new Date(Date.now() + 3600000).toISOString(), status: "scheduled", requires_gps: record.requiresGps ?? true, requires_signature: record.requiresSignature ?? false, created_by: "30000000-0000-0000-0000-000000000001" })
  },
  checklists: {
    storeFile: "admin-checklists.json",
    seed: [normalizeChecklist(checklist)],
    supabaseTable: "checklists",
    toDb: (record) => ({ organization_id: DEMO_ORG_UUID, object_id: "20000000-0000-0000-0000-000000000001", external_id: record.id, name: record.name || "Neue Checkliste", active: true })
  }
};

export function isAdminResource(value: string): value is AdminResource {
  return value in configs;
}

export async function readAdminResource(resource: AdminResource): Promise<ResourceRecord[]> {
  const config = configs[resource];
  const local = await readJsonFile<ResourceRecord[]>(config.storeFile, config.seed);
  return local;
}

export async function createAdminResource(resource: AdminResource, input: Record<string, unknown>) {
  const config = configs[resource];
  const now = new Date().toISOString();
  const record: ResourceRecord = {
    id: String(input.id || `${resource}-${Date.now()}`),
    ...input,
    createdAt: now,
    updatedAt: now
  };
  const rows = await readAdminResource(resource);
  const next = [record, ...rows.filter((item) => item.id !== record.id)];
  await writeJsonFile(config.storeFile, next);
  if (hasSupabaseServer() && config.supabaseTable && config.toDb) {
    try {
      await supabaseRest(`/rest/v1/${config.supabaseTable}`, {
        method: "POST",
        headers: { prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(config.toDb(record))
      });
    } catch (error) {
      console.warn(`Supabase upsert for ${resource} failed`, error);
    }
  }
  return record;
}

export async function updateAdminResource(resource: AdminResource, id: string, patch: Record<string, unknown>) {
  const config = configs[resource];
  const rows = await readAdminResource(resource);
  const now = new Date().toISOString();
  const next = rows.map((item) => item.id === id ? { ...item, ...patch, updatedAt: now } : item);
  await writeJsonFile(config.storeFile, next);
  const updated = next.find((item) => item.id === id) || null;
  if (updated && hasSupabaseServer() && config.supabaseTable && config.toDb) {
    try {
      await supabaseRest(`/rest/v1/${config.supabaseTable}?external_id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(config.toDb(updated))
      });
    } catch (error) {
      console.warn(`Supabase patch for ${resource} failed`, error);
    }
  }
  return updated;
}

export async function deleteAdminResource(resource: AdminResource, id: string) {
  const config = configs[resource];
  const rows = await readAdminResource(resource);
  const next = rows.filter((item) => item.id !== id);
  await writeJsonFile(config.storeFile, next);
  if (hasSupabaseServer() && config.supabaseTable) {
    try {
      await supabaseRest(`/rest/v1/${config.supabaseTable}?external_id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch (error) {
      console.warn(`Supabase delete for ${resource} failed`, error);
    }
  }
  return { deleted: rows.length - next.length };
}
