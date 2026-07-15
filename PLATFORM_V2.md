# CleanCheck Modular Platform V2

## Implemented in this build

- Shared module registry for CleanCheck, FoodCheck, FacilityCheck, SafetyCheck, HospitalityCheck and SiteCheck.
- Tenant module settings and feature-flag capable database model.
- Generic resource graph for sites, buildings, floors, rooms, areas, assets, equipment, vehicles, machines, projects, project sections and measurement points.
- Shared inspection-template, scheduling, measurement, finding and corrective-action entities.
- Fine-grained permissions in addition to legacy role names.
- Append-only activity log and completed-inspection mutation guard.
- Module management UI, six navigable module dashboards, resource registry, universal template builder and action center.
- Mobile module workflow for every module.
- Realistic linked demo resources, findings, actions and template library without personal guest data.

## Database migration

Apply `database/migrations/20260714_modular_platform.sql` after the existing production schema. The migration reuses `organizations`, `organization_members` and `customers`, adds indexes, enables RLS on all tenant tables and creates membership helper functions.

## External integrations marked as prepared

IoT sensors, PMS, ERP, building control, accounting, Teams, Slack, SMS and external ticket systems remain adapter targets. No fake “connected” state is shown.

## Known limitations

The browser demo uses linked typed demo data. Production persistence of the new UI must be connected to the migration through the existing Supabase REST layer. AI photo analysis, speech transcription and external messaging require provider credentials and explicit data-processing configuration. Legal or specialist inspections remain the responsibility of qualified persons.
