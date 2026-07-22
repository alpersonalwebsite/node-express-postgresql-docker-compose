FROM node:16-alpine

WORKDIR /app

# Install dependencies first so the layer is cached when only source changes.
# npm ci gives a clean, reproducible install from the committed lockfile.
COPY package*.json ./
RUN npm ci

# Copy the source and compile with Babel
COPY . .
RUN npm run build

# Illustrative default only; the published port comes from docker-compose (${PORT})
EXPOSE 3000

CMD ["node", "dist/index.js"]
