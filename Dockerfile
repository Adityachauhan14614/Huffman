# --- Stage 1: Build & Run Environment ---
FROM node:20-bookworm-slim

# Install C++17 build tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    g++ \
    make \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./
COPY frontend/package*.json ./frontend/

# Install dependencies
RUN npm install
RUN cd frontend && npm install

# Copy application source code
COPY . .

# Compile C++ Huffman Engine & Build React Frontend
RUN npm run build

# Expose server port
ENV PORT=3001
ENV NODE_ENV=production
EXPOSE 3001

# Start the unified full-stack server
CMD [" node\, \server/index.js\]
