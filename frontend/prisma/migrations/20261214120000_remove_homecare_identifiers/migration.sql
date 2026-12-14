-- Remove legacy identifier values from existing data.

-- Rename legacy demo account email domain.
UPDATE "User"
SET "email" = replace("email", '@getmohomecare.local', '@getmopharmacy.local')
WHERE "email" LIKE '%@getmohomecare.local';

-- Update the stored support email setting.
UPDATE "SiteSetting"
SET "value" = to_jsonb('info@getmopharmacy.co.ke'::text)
WHERE "key" = 'supportEmail'
  AND "value"::text LIKE '%getmohomecare%';
