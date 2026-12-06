# syntax=docker/dockerfile:1

FROM node:25-slim AS build
WORKDIR /app
# corepack est absent/casse sur node:25-slim — installer pnpm via npm (version = celle de
# "packageManager" dans package.json).
RUN npm install -g pnpm@12.8.1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .

# Variables publiques injectees au build (secrets d'Environment GitHub -> build-args).
ARG NUXT_PUBLIC_API_URL
ARG NUXT_PUBLIC_ENVIRONMENT
ARG NUXT_PUBLIC_LEGAL_NAME
ARG NUXT_PUBLIC_LEGAL_STATUS
ARG NUXT_PUBLIC_LEGAL_ADDRESS
ARG NUXT_PUBLIC_LEGAL_REGISTRATION
ARG NUXT_PUBLIC_LEGAL_CONTACT_EMAIL

ENV NUXT_PUBLIC_API_URL=${NUXT_PUBLIC_API_URL} \
    NUXT_PUBLIC_ENVIRONMENT=${NUXT_PUBLIC_ENVIRONMENT} \
    NUXT_PUBLIC_LEGAL_NAME=${NUXT_PUBLIC_LEGAL_NAME} \
    NUXT_PUBLIC_LEGAL_STATUS=${NUXT_PUBLIC_LEGAL_STATUS} \
    NUXT_PUBLIC_LEGAL_ADDRESS=${NUXT_PUBLIC_LEGAL_ADDRESS} \
    NUXT_PUBLIC_LEGAL_REGISTRATION=${NUXT_PUBLIC_LEGAL_REGISTRATION} \
    NUXT_PUBLIC_LEGAL_CONTACT_EMAIL=${NUXT_PUBLIC_LEGAL_CONTACT_EMAIL}

RUN pnpm run generate

FROM nginx:1.27-alpine AS runtime
COPY --from=build /app/.output/public /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
