# Root-context monorepo build; build one selected workspace and run the standalone Node server.
FROM node:22.22.3-bookworm-slim AS dependencies
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps ./apps
COPY packages ./packages
COPY turbo.json tsconfig.base.json ./
RUN npm ci --no-audit --no-fund

FROM dependencies AS builder
ARG APP_DIR=apps/academy
ARG APP_PACKAGE=@gdi/academy
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_COMPANION_APK_URL=
ARG NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION=false
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
ENV NEXT_PUBLIC_COMPANION_APK_URL=${NEXT_PUBLIC_COMPANION_APK_URL} \
    NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION=${NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION}
ENV NODE_ENV=production
RUN npm run build --workspace=${APP_PACKAGE}
RUN test -f "${APP_DIR}/.next/standalone/${APP_DIR}/server.js"

FROM node:22.22.3-bookworm-slim AS runner
ARG APP_DIR=apps/academy
ARG APP_PORT=3000
ENV NODE_ENV=production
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
