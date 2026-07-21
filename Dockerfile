FROM node:16-alpine

WORKDIR /app

# Install dependencies first so the layer is cached when only source changes
COPY package*.json ./
RUN npm install

# Copy the source and compile with Babel
COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/index.js"]
