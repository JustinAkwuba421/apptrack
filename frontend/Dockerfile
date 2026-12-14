# Stage 1: build the React app
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: serve the built files with nginx
FROM nginx:1.27-alpine

# PORT: Cloud Run sets this to 8080
# API_URL: the backend address the browser should call
ENV PORT=8080
ENV API_URL=http://localhost:5001

# nginx fills in ${PORT} and ${API_URL} from this template when it starts
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
