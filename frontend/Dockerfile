# ---- build stage ----
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration production

# ---- serve stage ----
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Angular outputs to dist/<project-name>/browser — project name assumed "forepets"
COPY --from=build /app/dist/forepets/browser /usr/share/nginx/html
EXPOSE 80
