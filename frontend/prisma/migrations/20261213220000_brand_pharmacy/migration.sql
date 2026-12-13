-- Rename the remaining Homecare branding in stored data.

-- AlterTable
ALTER TABLE "BlogPost" ALTER COLUMN "author" SET DEFAULT 'Getmo Pharmacy';

-- Data migration: update existing blog authors.
UPDATE "BlogPost"
SET "author" = 'Getmo Pharmacy'
WHERE "author" = 'Getmo Homecare';
