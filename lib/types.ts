export type Role = "platform_admin" | "service_admin" | "team_lead" | "employee" | "customer" | "property_manager";
export type ShiftStatus = "geplant" | "gestartet" | "pausiert" | "abgeschlossen" | "wartet_auf_freigabe" | "überfällig";
export type DefectPriority = "Niedrig" | "Mittel" | "Hoch";
export type DefectStatus = "Neu" | "Gesehen" | "In Bearbeitung" | "Rückfrage" | "Erledigt" | "Abgelehnt";
export type PhotoMode = "none" | "optional" | "min_one" | "before" | "after" | "before_after" | "on_defect";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  organizationId: string;
  language: "de" | "en" | "pl" | "ru" | "uk";
}

export interface Organization {
  id: string;
  name: string;
  type: "platform" | "cleaning_company" | "customer" | "property_manager";
  subscriptionPlan: "Starter" | "Pro" | "Premium";
  subscriptionStatus: "trial" | "active" | "past_due" | "cancelled";
  maxObjects: number;
  maxUsers: number;
  maxStorageMb: number;
  maxAiRequestsPerMonth: number;
  settings: OrganizationSettings;
}

export interface OrganizationSettings {
  productName: string;
  accentColor: string;
  language: string;
  timezone: string;
  gpsMode: "disabled" | "optional" | "required_checkin_checkout";
  timeTracking: "none" | "checkin_checkout" | "with_breaks";
  photoVisibilityDefault: "all" | "approved_only" | "reports_only" | "object_based";
  reportApproval: "instant" | "internal_review" | "manual" | "auto_after_hours";
  hideEmployeeRatings: boolean;
}

export interface Customer {
  id: string;
  organizationId: string;
  name: string;
  contact: string;
  email: string;
  status: "aktiv" | "in_onboarding" | "pausiert";
}

export interface ServiceObject {
  id: string;
  organizationId: string;
  customerId: string;
  name: string;
  address: string;
  type: string;
  active: boolean;
  qrCodeToken: string;
  photoVisibilitySetting: OrganizationSettings["photoVisibilityDefault"];
  gpsRequired: boolean;
  signatureRequired: boolean;
  qualityScore: number;
}

export interface ObjectArea {
  id: string;
  objectId: string;
  name: string;
  order: number;
  active: boolean;
  type?: string;
  floor?: string;
}

export interface ChecklistTask {
  id: string;
  checklistId: string;
  areaId: string;
  title: string;
  description: string;
  frequency: "täglich" | "wöchentlich" | "monatlich" | "einmalig" | "bei Bedarf" | "saisonal" | "individuell";
  estimatedMinutes: number;
  required: boolean;
  photoMode: PhotoMode;
  minPhotos: number;
  allowVoiceNote: boolean;
  allowDefect: boolean;
  order: number;
  active: boolean;
}

export interface Checklist {
  id: string;
  organizationId: string;
  objectId: string;
  name: string;
  tasks: ChecklistTask[];
}

export interface Shift {
  id: string;
  objectId: string;
  assignedEmployeeId: string;
  scheduledStart: string;
  scheduledEnd: string;
  actualStart?: string;
  actualEnd?: string;
  status: ShiftStatus;
  progress: number;
  requiresGps: boolean;
  requiresSignature: boolean;
  checklistId: string;
  createdBy: string;
}

export interface Defect {
  id: string;
  shiftId: string;
  objectId: string;
  areaId: string;
  title: string;
  description: string;
  priority: DefectPriority;
  status: DefectStatus;
  reportedBy: string;
  visibleToCustomer: boolean;
  potentialExtraService: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  label: string;
  timestamp: string;
  tone: "info" | "success" | "warning" | "danger";
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: string;
  role: string;
  objects: string;
  employees: string;
  features: string[];
  message: string;
  status: "Neu" | "Kontaktiert" | "Demo geplant" | "Angebot gesendet" | "Gewonnen" | "Verloren";
  createdAt: string;
  notes?: string;
  demoDate?: string;
  source?: string;
}
