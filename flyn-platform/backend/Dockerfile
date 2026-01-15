# Production Stage
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY tsconfig*.json nest-cli.json ./

COPY src ./src

COPY flyn-94396-7ce795973be9.json ./flyn-94396-7ce795973be9.json

RUN npm run build

FROM node:20-alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/app

COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

COPY --from=builder /usr/src/app/dist ./dist

# Copy firebase service account file used by firebase-admin at runtime
COPY --from=builder /usr/src/app/flyn-94396-7ce795973be9.json ./dist/flyn-94396-7ce795973be9.json
COPY --from=builder /usr/src/app/flyn-94396-7ce795973be9.json ./flyn-94396-7ce795973be9.json

# Expose the port the app runs on
EXPOSE 3000

# Command to run the application
CMD ["node", "dist/src/main.js"]
