FROM node:20-alpine

WORKDIR /app

# Install only the packages needed to run (not test) the app
COPY package*.json ./
RUN npm install --omit=dev

COPY . .

# Cloud Run sets PORT automatically; 5001 is the local default
ENV PORT=5001
EXPOSE 5001

CMD ["node", "server.js"]
