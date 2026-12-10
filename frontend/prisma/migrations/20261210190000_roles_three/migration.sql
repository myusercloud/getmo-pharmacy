-- Consolidate to three roles: CUSTOMER, SUPER_ADMIN, PHARMACIST.
-- Remove deprecated role assignments/accounts before narrowing the enum.
DELETE FROM "RolePermission" WHERE "role"::text IN ('ADMIN', 'ORDER_MANAGER', 'INVENTORY_MANAGER');
DELETE FROM "User" WHERE "role"::text IN ('ADMIN', 'ORDER_MANAGER', 'INVENTORY_MANAGER');

-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('CUSTOMER', 'SUPER_ADMIN', 'PHARMACIST');
ALTER TABLE "public"."User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TABLE "RolePermission" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "public"."Role_old";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'CUSTOMER';
COMMIT;

