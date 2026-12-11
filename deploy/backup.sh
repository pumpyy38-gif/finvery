#!/bin/bash
set -e
STAMP=$(date +%Y%m%d-%H%M)
DIR=/opt/backups/finvery
mkdir -p "$DIR"
tar -czf "$DIR/db-$STAMP.tar.gz" -C /opt/finvery/storage db.json 2>/dev/null || true
tar -czf "$DIR/env-$STAMP.tar.gz" -C /opt/finvery .env.production 2>/dev/null || true
find "$DIR" -type f -mtime +14 -delete
