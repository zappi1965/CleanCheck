import { checklist, customers, serviceObjects, shifts } from "./demo-data";
import type { Checklist, Customer, ServiceObject, Shift } from "./types";
import { readJsonFile, writeJsonFile } from "./server-store";

/**
 * Lightweight JSON-backed resources used by the browser-testable demo.
 * Live/Supabase mutations must use dedicated, RLS-backed domain endpoints.
 * Keeping this adapter demo-only prevents service-role writes with seed UUIDs.
 */
export type AdminResource = "customers" | "objects" | "employees" | "schedules" | "checklists";
export type ResourceRecord = Record<string, unknown> & { id: string; organizationId?: string; createdAt?: string; updatedAt?: string };

type ResourceConfig = { storeFile: string; seed: ResourceRecord[] };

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
  const object = serviceObjects.find((item) => item.id === shift.objectId);
  return {
    ...shift,
    organizationId: object?.organizationId,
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
  { id: "u-employee", organizationId: "org-saubernord", name: "Anna Kowalska", email: "anna@saubernord.demo", role: "employee", language: "pl", assignedObjects: "Büro Müller GmbH, Ferienwohnung Seeblick", assignedObjectIds: ["obj-buero", "obj-seeblick"], status: "aktiv", createdAt: "2026-07-07T08:00:00+02:00" },
  { id: "u-lead", organizationId: "org-saubernord", name: "Stefan Müller", email: "stefan@saubernord.demo", role: "team_lead", language: "de", assignedObjects: "Wohnanlage Parkblick", assignedObjectIds: [], status: "aktiv", createdAt: "2026-07-07T08:00:00+02:00" },
  { id: "u-viktor", organizationId: "org-saubernord", name: "Viktor Petrenko", email: "viktor@saubernord.demo", role: "employee", language: "uk", assignedObjects: "Praxis Schmidt", assignedObjectIds: ["obj-praxis"], status: "eingeladen", createdAt: "2026-07-07T08:00:00+02:00" },
  { id: "u-maria", organizationId: "org-saubernord", name: "Maria Schmidt", email: "maria@saubernord.demo", role: "employee", language: "de", assignedObjects: "Treppenhaus Lindenstraße 12", assignedObjectIds: ["obj-treppenhaus"], status: "aktiv", createdAt: "2026-07-07T08:00:00+02:00" }
];

const configs: Record<AdminResource, ResourceConfig> = {
  customers: { storeFile: "admin-customers.json", seed: customers.map(normalizeCustomer) },
  objects: { storeFile: "admin-objects.json", seed: serviceObjects.map(normalizeObject) },
  employees: { storeFile: "admin-employees.json", seed: employeeSeeds },
  schedules: { storeFile: "admin-schedules.json", seed: shifts.map(normalizeShift) },
  checklists: { storeFile: "admin-checklists.json", seed: [normalizeChecklist(checklist)] }
};

export function isAdminResource(value: string): value is AdminResource {
  return value in configs;
}

export async function readAdminResource(resource: AdminResource): Promise<ResourceRecord[]> {
  const config = configs[resource];
  return readJsonFile<ResourceRecord[]>(config.storeFile, config.seed);
}

export async function createAdminResource(resource: AdminResource, input: Record<string, unknown>) {
  const config = configs[resource];
  const now = new Date().toISOString();
  const record: ResourceRecord = {
    ...input,
    id: String(input.id || `${resource}-${crypto.randomUUID()}`),
    createdAt: now,
    updatedAt: now
  };
  const rows = await readAdminResource(resource);
  const next = [record, ...rows.filter((item) => item.id !== record.id)];
  await writeJsonFile(config.storeFile, next);
  return record;
}

export async function updateAdminResource(resource: AdminResource, id: string, patch: Record<string, unknown>) {
  const config = configs[resource];
  const rows = await readAdminResource(resource);
  if (!rows.some((item) => item.id === id)) return null;
  const now = new Date().toISOString();
  const next = rows.map((item) => item.id === id ? { ...item, ...patch, id: item.id, organizationId: item.organizationId, updatedAt: now } : item);
  await writeJsonFile(config.storeFile, next);
  return next.find((item) => item.id === id) || null;
}

export async function deleteAdminResource(resource: AdminResource, id: string) {
  const config = configs[resource];
  const rows = await readAdminResource(resource);
  const next = rows.filter((item) => item.id !== id);
  await writeJsonFile(config.storeFile, next);
  return { deleted: rows.length - next.length };
}
