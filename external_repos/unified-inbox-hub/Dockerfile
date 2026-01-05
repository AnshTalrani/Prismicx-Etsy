# Build stage
FROM node:18-alpine AS build

WORKDIR /app

COPY package.json ./
COPY package-lock.json ./

# Prefer ci for reproducible builds
RUN npm ci --no-audit --no-fund

# Copy the rest of the source
COPY . .

# Build with a base path so the app can live under /unified-inbox/
ARG BASE_PATH=/unified-inbox/
RUN npm run build -- --base=${BASE_PATH}

# Production stage
FROM nginx:stable-alpine

# Copy the built assets
COPY --from=build /app/dist /usr/share/nginx/html

# Nginx config for SPA fallback
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
