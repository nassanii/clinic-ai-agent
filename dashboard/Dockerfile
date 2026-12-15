FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

# VITE_* values are baked into the JS at build time

ARG VITE_API_URL
ARG VITE_SENTRY_DSN=
ARG VITE_GIT_SHA=unknown
ENV VITE_API_URL=$VITE_API_URL \
    VITE_SENTRY_DSN=$VITE_SENTRY_DSN \
    VITE_GIT_SHA=$VITE_GIT_SHA
RUN npm run build

# ---- Stage 2: serve them with Caddy ----
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
EXPOSE 8080
