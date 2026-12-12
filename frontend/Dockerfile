# Stage 1: Build the react app
FROM node:26-alpine AS builder

# Set working directory on the container
WORKDIR /app

# Install Dependencies first - cache will be used if these are unchanged
COPY package*.json ./
RUN npm ci

# Set environment variable for production build
ARG REACT_APP_API_URL=/api
ENV REACT_APP_API_URL=$REACT_APP_API_URL

# Copy the rest of the application code to the container
COPY . .
RUN npm run build 

# Stage 2: Serve static files
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 80