# Candidate connected image. Build-only preparation; no host deployment here.
# Public URL and publishable/anon key are embedded in browser bundles.
FROM node:22.22.3-bookworm-slim AS dependencies
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps ./apps
COPY packages ./packages
COPY scripts/check-public-env.mjs scripts/check-public-env.d.mts ./scripts/
COPY turbo.json tsconfig.base.json ./
RUN npm ci --no-audit --no-fund

FROM dependencies AS builder
ARG APP_DIR
ARG APP_PACKAGE
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
ENV NODE_ENV=production \
    GDI_CONNECTED_RELEASE=true \
    GDI_PUBLIC_SITE_ONLY=false \
    NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL} \
    NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF=${NEXT_PUBLIC_GDI_EXPECTED_SUPABASE_PROJECT_REF} \
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY} \
    NEXT_PUBLIC_STUDENT_STAGING_ENABLED=true \
    NEXT_PUBLIC_STUDENT_SIGNUP_ENABLED=false \
    NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION=false \
    NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT=false \
    NEXT_PUBLIC_ENABLE_STUDENT_QR=false \
    NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES=false \
    NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE=false \
    NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT=false \
    NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER=false
# Reject incompatible workspace/path pairs and configuration before building.
RUN case "${APP_DIR}:${APP_PACKAGE}" in \
      apps/academy:@gdi/academy|apps/master-os:@gdi/master-os|apps/student-app:@gdi/student-app) ;; \
      *) echo 'Unsupported application build target' >&2; exit 1 ;; \
    esac && \
    node --input-type=module -e 'import {assertConnectedReleaseEnv} from "./scripts/check-public-env.mjs"; assertConnectedReleaseEnv(process.env)' && \
    npm run build --workspace="${APP_PACKAGE}" && \
    test -f "${APP_DIR}/.next/standalone/${APP_DIR}/server.js"

FROM node:22.22.3-bookworm-slim AS runner
ARG APP_DIR
ARG APP_PORT
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=${APP_PORT} GDI_ENABLE_ATTENDANCE_SCANNER=false
WORKDIR /app
RUN mkdir -p "/app/${APP_DIR}" /app/tmp && chown -R node:node /app
COPY --from=builder --chown=node:node /repo/${APP_DIR}/.next/standalone ./
COPY --from=builder --chown=node:node /repo/${APP_DIR}/.next/static ./${APP_DIR}/.next/static
COPY --from=builder --chown=node:node /repo/${APP_DIR}/public ./${APP_DIR}/public
WORKDIR /app/${APP_DIR}
USER node
EXPOSE ${APP_PORT}
CMD ["node", "server.js"]
