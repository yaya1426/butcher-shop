FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Updates the database, then exits. deploy.sh runs it once per deploy. It is an image of
# its own because the Prisma CLI is far larger than the server.
FROM node:24-alpine AS migrate
WORKDIR /app
ENV PRISMA_DISABLE_TELEMETRY=1
COPY package.json package-lock.json ./
RUN npm ci
COPY prisma.config.ts ./
COPY src/data ./src/data
COPY migrations ./migrations
USER node
CMD ["npm", "run", "--silent", "db:migrate"]

FROM node:24-alpine AS server
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
# A new volume mounted here starts with this owner.
RUN mkdir -p /data/images && chown node:node /data/images
USER node
CMD ["node", "--enable-source-maps", "dist/index.js"]
