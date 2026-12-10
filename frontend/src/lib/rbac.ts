import type { Role } from "@prisma/client";

export const PERMISSIONS = {
  "dashboard:read": "View admin dashboard",
  "products:read": "View products and inventory",
  "products:write": "Create, edit and archive products",
  "categories:write": "Manage categories and brands",
  "inventory:write": "Adjust stock and view inventory levels",
  "orders:read": "View orders",
  "orders:write": "Update order status and fulfilment",
  "transactions:read": "View payment transactions",
  "refunds:write": "Process refunds",
  "customers:read": "View customer accounts",
  "prescriptions:read": "View prescription submissions",
  "prescriptions:review": "Approve or reject prescriptions",
  "coupons:write": "Manage promotional codes",
  "content:write": "Manage website content and blog",
  "users:manage": "Manage staff users, roles and permissions",
  "settings:manage": "Manage site settings",
  "audit:read": "View audit logs",
} as const;

export type Permission = keyof typeof PERMISSIONS;

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  CUSTOMER: [],
  SUPER_ADMIN: Object.keys(PERMISSIONS) as Permission[],
  // Pharmacist has near-full operational access (everything except managing
  // staff accounts, which remains exclusive to the Super Admin).
  PHARMACIST: (Object.keys(PERMISSIONS) as Permission[]).filter(
    (p) => p !== "users:manage",
  ),
};

export function permissionsForRole(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function roleCan(role: Role | undefined | null, permission: Permission) {
  if (!role) return false;
  return permissionsForRole(role).includes(permission);
}

export const ROLE_LABELS: Record<Role, string> = {
  CUSTOMER: "Customer",
  SUPER_ADMIN: "Super Admin",
  PHARMACIST: "Pharmacist",
};
