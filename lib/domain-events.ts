import { appendJsonItem, readJsonFile } from "./server-store";
import { hasSupabaseServer, supabaseRest } from "./supabase-rest";
import { shouldFailInsteadOfFallback } from "./runtime-mode";
import type { CleanCheckSession } from "./session";

export type DomainEventType =
  | "shift.checked_in"
  | "shift.task_updated"
  | "shift.checked_out"
  | "shift.completed"
  | "defect.created"
  | "defect.action_created"
  | "photo.uploaded"
  | "signature.created"
  | "report.snapshot_created"
  | "report.delivered"
  | "notification.sent"
  | "data.retention_checked"
  | "export.created"
  | "security.rls_test_run";

export type DomainEvent = {
  id: string;
  type: DomainEventType | string;
  organizationId: string;
  actorUserId?: string;
  actorRole?: string;
  entityType?: string;
  entityId?: string;
  payload: Record<string, unknown>;
  effects: string[];
  status: "queued" | "processed" | "failed";
  createdAt: string;
};

export type EmitEventInput = {
  type: DomainEventType | string;
  organizationId?: string;
  actorUserId?: string;
  actorRole?: string;
  entityType?: string;
  entityId?: string;
  payload?: Record<string, unknown>;
  session?: CleanCheckSession;
};

function effectsFor(type: string) {
  const effects = ["audit_log"];
  if (type.startsWith("shift.") || type.startsWith("defect.") || type.startsWith("report.")) effects.push("attention_items");
  if (["shift.completed", "defect.created", "report.delivered"].includes(type)) effects.push("notification_log");
  if (["shift.completed", "signature.created"].includes(type)) effects.push("report_snapshot");
  if (type.startsWith("report.")) effects.push("customer_action_items");
  return effects;
}

export async function emitDomainEvent(input: EmitEventInput) {
  const event: DomainEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type: input.type,
    organizationId: input.organizationId || input.session?.organizationId || "00000000-0000-0000-0000-000000000001",
    actorUserId: input.actorUserId || input.session?.userId,
    actorRole: input.actorRole || input.session?.role,
    entityType: input.entityType,
    entityId: input.entityId,
    payload: input.payload || {},
    effects: effectsFor(input.type),
    status: "processed",
    createdAt: new Date().toISOString()
  };

  if (hasSupabaseServer()) {
    try {
      await supabaseRest("/rest/v1/domain_events", {
        method: "POST",
        headers: { prefer: "return=minimal" },
        body: JSON.stringify({
          id: event.id,
          type: event.type,
          organization_id: event.organizationId,
          actor_user_id: event.actorUserId,
          actor_role: event.actorRole,
          entity_type: event.entityType,
          entity_id: event.entityId,
          payload: event.payload,
          effects: event.effects,
          status: event.status,
          created_at: event.createdAt
        })
      });
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
      await appendJsonItem<DomainEvent>("domain-events", { ...event, status: "failed", payload: { ...event.payload, supabaseError: error instanceof Error ? error.message : String(error) } });
      return event;
    }
  } else {
    await appendJsonItem<DomainEvent>("domain-events", event);
  }
  return event;
}

export async function listDomainEvents(limit = 100) {
  if (hasSupabaseServer()) {
    try {
      return await supabaseRest<DomainEvent[]>(`/rest/v1/domain_events?select=*&order=created_at.desc&limit=${limit}`);
    } catch (error) {
      if (shouldFailInsteadOfFallback()) throw error;
    }
  }
  const items = await readJsonFile<DomainEvent[]>("domain-events", []);
  return items.slice(0, limit);
}
