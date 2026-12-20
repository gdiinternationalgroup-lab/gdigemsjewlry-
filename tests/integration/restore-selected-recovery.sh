#!/usr/bin/env bash
# Only the two disposable CI containers are allowed. Never target a host DB.
set -euo pipefail
case "${1:-}" in
  supabase_db_gdi-hosted-recovery-ci|supabase_db_gdi-recovery-ci) db=$1 ;;
  *) echo '::error::Refusing non-disposable recovery target.'; exit 1 ;;
esac
# Injection is supported exclusively for a no-secret isolated CI rollback test.
if [[ $# -gt 1 ]]; then
  [[ "$#" == 2 && "$db" == supabase_db_gdi-recovery-ci && ( "$2" == --test-rollback || "$2" == --test-orphan ) ]] || { echo '::error::Invalid restore test mode.'; exit 1; }
fi
: "${RUNNER_TEMP:?runner temp required}"
dump="$RUNNER_TEMP/gdi-hosted-staging.dump"
test -s "$dump" || { echo '::error::Recovery archive missing or empty.'; exit 1; }
umask 077
tmp=$(mktemp -d "$RUNNER_TEMP/gdi-selected-restore.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
fail() { echo "::error::Recovery restore stage=$1; details withheld."; exit 1; }
# A successful list verifies the archive TOC; selected restore below reads the
# compressed payload. Never print table contents or dump error text.
docker exec -i "$db" pg_restore --list --file=- < "$dump" > "$tmp/toc" 2> "$tmp/error" || fail archive_list
for table in users identities mfa_factors; do
  grep -Eq " TABLE DATA auth ${table} " "$tmp/toc" || fail required_auth_table
done
for table in profiles students courses enrollments library_items; do
  grep -Eq " TABLE DATA public ${table} " "$tmp/toc" || fail required_public_table
done
grep -Eq ' SEQUENCE SET public student_number_seq ' "$tmp/toc" || fail required_sequence
# Do not send any SQL to the target unless both extraction commands succeed.
# pg_restore's default is stdout, but --file=- makes that explicit.
docker exec -i "$db" pg_restore --data-only --no-owner --no-acl --schema=public --file=- < "$dump" > "$tmp/public.sql" 2> "$tmp/error" || fail extract_public
docker exec -i "$db" pg_restore --data-only --no-owner --no-acl --schema=auth --table=users --table=identities --table=mfa_factors --file=- < "$dump" > "$tmp/auth.sql" 2> "$tmp/error" || fail extract_auth
# Reject a seeded target instead of deleting or overwriting any data. This check,
# both imports and FK checks run in one local transaction. Sequence setval is
# nontransactional in PostgreSQL: any failure means discard the entire runner
# stack, never reuse this target.
cat > "$tmp/pre.sql" <<'SQL'
DO $$ DECLARE t record; occupied boolean; BEGIN
 FOR t IN SELECT n.nspname,c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE c.relkind IN ('r','p') AND (n.nspname='public' OR (n.nspname='auth' AND c.relname IN ('users','identities','mfa_factors')))
 LOOP EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I.%I LIMIT 1)',t.nspname,t.relname) INTO occupied;
  IF occupied THEN RAISE EXCEPTION 'recovery target is not empty'; END IF;
 END LOOP;
END $$;
SET LOCAL session_replication_role=replica;
SQL
cat > "$tmp/post.sql" <<'SQL'
DO $$ DECLARE fk record; join_expr text; present_expr text; partial_expr text; broken boolean; BEGIN
 FOR fk IN SELECT con.*, child.oid AS child_oid, parent.oid AS parent_oid,
    nc.nspname AS child_ns, child.relname AS child_name,
    np.nspname AS parent_ns, parent.relname AS parent_name
   FROM pg_constraint con JOIN pg_class child ON child.oid=con.conrelid
    JOIN pg_namespace nc ON nc.oid=child.relnamespace
    JOIN pg_class parent ON parent.oid=con.confrelid
    JOIN pg_namespace np ON np.oid=parent.relnamespace
   WHERE con.contype='f' AND (nc.nspname='public' OR (nc.nspname='auth' AND child.relname IN ('users','identities','mfa_factors')))
 LOOP
  SELECT string_agg(format('ch.%I = pa.%I',a.attname,b.attname),' AND ' ORDER BY k.i),
         string_agg(format('ch.%I IS NOT NULL',a.attname),' AND ' ORDER BY k.i),
         string_agg(format('ch.%I IS NOT NULL',a.attname),' OR ' ORDER BY k.i)
  INTO join_expr,present_expr,partial_expr
  FROM generate_subscripts(fk.conkey,1) k(i)
   JOIN pg_attribute a ON a.attrelid=fk.child_oid AND a.attnum=fk.conkey[k.i]
   JOIN pg_attribute b ON b.attrelid=fk.parent_oid AND b.attnum=fk.confkey[k.i];
  IF join_expr IS NULL THEN RAISE EXCEPTION 'recovery FK metadata unavailable'; END IF;
  EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I.%I ch WHERE (%s) AND NOT EXISTS (SELECT 1 FROM %I.%I pa WHERE %s))',
    fk.child_ns,fk.child_name,present_expr,fk.parent_ns,fk.parent_name,join_expr) INTO broken;
  IF broken THEN RAISE EXCEPTION 'recovery foreign-key violation'; END IF;
  IF fk.confmatchtype='f' THEN
   EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I.%I ch WHERE (%s) AND NOT (%s))',fk.child_ns,fk.child_name,partial_expr,present_expr) INTO broken;
   IF broken THEN RAISE EXCEPTION 'recovery full-match foreign-key violation'; END IF;
  END IF;
 END LOOP;
END $$;
SQL
if [[ ${2:-} == --test-orphan ]]; then
  cat > "$tmp/orphan.sql" <<'SQL'
UPDATE public.students SET profile_id='00000000-0000-0000-0000-000000000000' WHERE id=(SELECT id FROM public.students LIMIT 1);
SQL
else
  : > "$tmp/orphan.sql"
fi
if [[ ${2:-} == --test-rollback ]]; then
  cat > "$tmp/injected.sql" <<'SQL'
DO $$ BEGIN RAISE EXCEPTION 'recovery test rollback'; END $$;
SQL
else
  : > "$tmp/injected.sql"
fi
if ! cat "$tmp/pre.sql" "$tmp/auth.sql" "$tmp/public.sql" "$tmp/orphan.sql" "$tmp/post.sql" "$tmp/injected.sql" | docker exec -i -e PGPASSWORD=postgres "$db" psql -X --single-transaction -h 127.0.0.1 -U supabase_admin -d postgres -v ON_ERROR_STOP=1 > "$tmp/output" 2> "$tmp/error"; then
  python3 tests/integration/recovery-restore-error.py "$tmp/error"
  exit 1
fi
echo 'PASS selected data restored to disposable target with transaction and foreign-key checks.'
