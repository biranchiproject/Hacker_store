# Stage 1: Build the application
FROM node:20-alpine AS builder

WORKDIR /app

# Install build dependencies
# We need python3, make, and g++ for some native modules if any (like pg)
RUN apk add --no-cache python3 make g++

# Copy package files and install all dependencies (including devDeps for build)
COPY package*.json ./
RUN npm install

# Copy the rest of the application code
COPY . .

# Build the client and server
RUN npm run build

# Stage 2: Production runner
FROM node:20-alpine AS runner

WORKDIR /app

# Install production-only dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy the built assets from the builder stage
COPY --from=builder /app/dist ./dist

# Set the environment to production
ENV NODE_ENV=production

# The application listens on port 5002 by default (from .env/process.env.PORT)
# AWS App Runner/ECS can override this, but we expose it for clarity
EXPOSE 5002

# Start the application
CMD ["npm", "start"]
