#!/usr/bin/env bash
# Restore a custom-format pg_dump backup. DESTRUCTIVE — use with care.
#
# Usage:
#   ./restore.sh backups/getmo_20260101T000000Z.dump
set -euo pipefail

FILE="${1:-}"
if [[ -z "$FILE" || ! -f "$FILE" ]]; then
  echo "Usage: $0 <backup.dump>" >&2
  exit 1
fi

CONTAINER="${CONTAINER:-getmo-pg}"
DB_USER="${DB_USER:-getmo}"
DB_NAME="${DB_NAME:-getmo}"

read -r -p "This will overwrite data in '$DB_NAME'. Continue? [y/N] " ans
[[ "$ans" =~ ^[Yy]$ ]] || { echo "Aborted."; exit 1; }

docker exec -i "$CONTAINER" pg_restore -U "$DB_USER" -d "$DB_NAME" --clean --if-exists < "$FILE"
echo "Restore complete: $FILE"
