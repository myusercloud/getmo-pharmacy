# Getmo Homecare — Shared domain contracts

Framework-agnostic reference data and contracts shared across services.

These JSON files are generated from the canonical TypeScript source in the frontend service (`frontend/src/lib/`) so that other services, documentation, mobile clients or integrations can consume the same definitions without importing application code.

| File | Source of truth | Contents |
|---|---|---|
| `data/counties.json` | `frontend/src/lib/site.ts` | The 47 Kenyan counties used in checkout/address forms |
| `data/permissions.json` | `frontend/src/lib/rbac.ts` | Permission catalogue and role → permission mapping |
| `data/statuses.json` | `frontend/src/lib/status.ts` | Order / payment / prescription status labels |

Regenerate after changing the source:

```bash
cd frontend
npx tsx -e "/* see docs/ARCHITECTURE.md */"
```

Or simply update the JSON to match. Do not diverge semantics between services.

## API surface

Server-side endpoints and actions are documented in [`../docs/API.md`](../docs/API.md).
