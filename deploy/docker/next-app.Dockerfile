# Root-context monorepo build; build one selected workspace and run the standalone Node server.
FROM node:22.22.3-bookworm-slim AS dependencies
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps ./apps
COPY packages ./packages
COPY scripts/check-public-env.mjs scripts/check-public-env.d.mts ./scripts/
COPY turbo.json tsconfig.base.json ./
RUN npm ci --no-audit --no-fund

FROM dependencies AS builder
ARG APP_DIR=apps/academy
ARG APP_PACKAGE=@gdi/academy
ARG GDI_PUBLIC_SITE_ONLY=true
ARG NEXT_PUBLIC_COMPANION_APK_URL=
ARG NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION=false
ARG NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT=false
ARG NEXT_PUBLIC_ENABLE_STUDENT_QR=false
ARG NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES=false
ARG NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE=false
ARG NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT=false
ARG NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER=false
ENV GDI_PUBLIC_SITE_ONLY=${GDI_PUBLIC_SITE_ONLY}
ENV NEXT_PUBLIC_COMPANION_APK_URL=${NEXT_PUBLIC_COMPANION_APK_URL} \
    NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION=${NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION} \
    NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT=${NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT} \
    NEXT_PUBLIC_ENABLE_STUDENT_QR=${NEXT_PUBLIC_ENABLE_STUDENT_QR} \
    NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES=${NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES} \
    NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE=${NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE} \
    NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT=${NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT} \
    NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER=${NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER}
ENV NODE_ENV=production
# This is exclusively the existing disconnected/public-only deployment path.
# Connected artifacts must use the separate guarded connected-release pipeline.
RUN test "${GDI_PUBLIC_SITE_ONLY}" = "true" && npm run build --workspace=${APP_PACKAGE}
RUN test -f "${APP_DIR}/.next/standalone/${APP_DIR}/server.js"

FROM node:22.22.3-bookworm-slim AS runner
ARG APP_DIR=apps/academy
ARG APP_PORT=3000
ARG GDI_PUBLIC_SITE_ONLY=true
ENV NODE_ENV=production
ENV GDI_PUBLIC_SITE_ONLY=${GDI_PUBLIC_SITE_ONLY}
ENV HOSTNAME=0.0.0.0
ENV PORT=${APP_PORT}
WORKDIR /app
RUN mkdir -p /app/${APP_DIR} /app/tmp && chown -R node:node /app
COPY --from=builder --chown=node:node /repo/${APP_DIR}/.next/standalone ./
COPY --from=builder --chown=node:node /repo/${APP_DIR}/.next/static ./${APP_DIR}/.next/static
COPY --from=builder --chown=node:node /repo/${APP_DIR}/public ./${APP_DIR}/public
WORKDIR /app/${APP_DIR}
USER node
EXPOSE ${APP_PORT}
CMD ["node", "server.js"]
