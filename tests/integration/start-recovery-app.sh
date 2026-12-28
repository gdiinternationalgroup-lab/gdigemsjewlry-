#!/usr/bin/env bash
# Recovery-only application. Must be called from the accepted app checkout.
set -euo pipefail
: "${RUNNER_TEMP:?}" "${ANON_KEY:?}"
export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:55321 NEXT_PUBLIC_SUPABASE_ANON_KEY="$ANON_KEY"
export NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT=false NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER=false NEXT_PUBLIC_ENABLE_STUDENT_QR=false NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE=false NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION=false NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT=false NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES=false GDI_ENABLE_ATTENDANCE_SCANNER=false
npm run build --workspace=@gdi/master-os > "$RUNNER_TEMP/gdi-recovery-build.log" 2>&1 || { echo '::error::Recovery-only application build failed; output withheld.'; exit 1; }
node node_modules/next/dist/bin/next start apps/master-os --hostname 127.0.0.1 --port 13248 > "$RUNNER_TEMP/gdi-recovery-app.log" 2>&1 &
for attempt in {1..60}; do if curl -fsS http://127.0.0.1:13248/api/health/live >/dev/null 2>&1; then exit 0; fi; sleep 2; done
echo '::error::Recovery-only application did not become healthy.'; exit 1
