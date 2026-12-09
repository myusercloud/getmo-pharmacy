#!/usr/bin/env bash
# Create a compressed, timestamped PostgreSQL backup using pg_dump.
#
# Usage:
#   ./backup.sh                      # uses container getmo-pg + DB from env
#   CONTAINER=my-pg DB_NAME=getmo ./backup.sh
#
# Restore with ./restore.sh <file.dump>
set -euo pipefail

CONTAINER="${CONTAINER:-getmo-pg}"
DB_USER="${DB_USER:-getmo}"
DB_NAME="${DB_NAME:-getmo}"
OUT_DIR="${OUT_DIR:-$(cd "$(dirname "$0")" && pwd)/backups}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"

mkdir -p "$OUT_DIR"
FILE="$OUT_DIR/${DB_NAME}_${STAMP}.dump"

docker exec "$CONTAINER" pg_dump -U "$DB_USER" -d "$DB_NAME" -Fc > "$FILE"
echo "Backup written: $FILE"

# Optional retention: delete backups older than 14 days.
find "$OUT_DIR" -name '*.dump' -type f -mtime +14 -delete 2>/dev/null || true
