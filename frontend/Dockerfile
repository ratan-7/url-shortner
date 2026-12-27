# Stage 1 - Build React application
FROM node:24-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

ARG VITE_API_URL=/api/v1
ARG VITE_BASE_URL=http://localhost:9001
ARG VITE_GOOGLE_CLIENT_ID=""

ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_BASE_URL=${VITE_BASE_URL}
ENV VITE_GOOGLE_CLIENT_ID=${VITE_GOOGLE_CLIENT_ID}

RUN npm run build


# Stage 2 - Serve static files
FROM nginx:alpine AS runtime

# Enable Nginx JavaScript module
RUN sed -i '1i load_module /usr/lib/nginx/modules/ngx_http_js_module.so;' \
    /etc/nginx/nginx.conf

# Allow Nginx workers to access the proxy secret
RUN sed -i '2i env PROXY_SECRET;' \
    /etc/nginx/nginx.conf

# Copy signing logic
COPY nginx/auth.js /etc/nginx/njs/auth.js

# Copy Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy React production build
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]