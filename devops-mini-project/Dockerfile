# ---- build stage ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
# ---- runtime stage ----
FROM node:20-alpine
ENV NODE_ENV=production PORT=3000
LABEL maintainer="Arnav (2547115)"       org.opencontainers.image.title="Arnav's StudyTrack"       org.opencontainers.image.authors="Arnav (Roll No. 2547115)"       org.opencontainers.image.description="DevOps mini project: CI/CD, Kubernetes, monitoring"       org.opencontainers.image.source="https://github.com/arnav25102004/DevOps"
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY public ./public
RUN chown -R node:node /app
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "src/server.js"]
