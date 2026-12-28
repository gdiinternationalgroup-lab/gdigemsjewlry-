# Separate, staging-only Master OS image. The public-only Dockerfile is unchanged.
FROM node:22.22.3-bookworm-slim AS dependencies
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps ./apps
COPY packages ./packages
COPY turbo.json tsconfig.base.json ./
# next.config.ts imports this guard; keep it present in the build stage.
COPY scripts/check-public-env.mjs scripts/check-public-env.d.mts ./scripts/
RUN npm ci --ignore-scripts --no-audit --no-fund

FROM dependencies AS builder
# NEXT_PUBLIC variables are embedded in browser JS: use ONLY a staging URL and
# publishable/anon key, never a service-role or secret key.
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG GDI_STAGING_CONFIG_SHA
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL} \
    NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY} \
    NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT=false \
    NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER=false \
    NEXT_PUBLIC_ENABLE_STUDENT_QR=false \
    NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE=false \
    NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION=false \
    NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT=false \
    NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES=false \
    NODE_ENV=production
# Refuse to label an image with a fingerprint that does not match its baked-in
# public URL/key. The label is still not proof of trusted build provenance.
RUN node -e 'const c=require("node:crypto");const u=process.env.NEXT_PUBLIC_SUPABASE_URL,k=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,h=process.env.GDI_STAGING_CONFIG_SHA;const actual=c.createHash("sha256").update(`NEXT_PUBLIC_SUPABASE_URL=${u}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${k}`).digest("hex");if(!u||!k||!h||h!==actual)process.exit(1)' && npm run build --workspace=@gdi/master-os
RUN test -f apps/master-os/.next/standalone/apps/master-os/server.js

FROM node:22.22.3-bookworm-slim AS runner
ARG GDI_STAGING_CONFIG_SHA
LABEL org.gdi.kind="master-os-staging" org.gdi.public-config-sha256="${GDI_STAGING_CONFIG_SHA}"
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3001 GDI_ENABLE_ATTENDANCE_SCANNER=false
WORKDIR /app
RUN mkdir -p /app/apps/master-os && chown -R node:node /app
COPY --from=builder --chown=node:node /repo/apps/master-os/.next/standalone ./
COPY --from=builder --chown=node:node /repo/apps/master-os/.next/static ./apps/master-os/.next/static
COPY --from=builder --chown=node:node /repo/apps/master-os/public ./apps/master-os/public
WORKDIR /app/apps/master-os
USER node
EXPOSE 3001
CMD ["node", "server.js"]
