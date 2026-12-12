FROM  node:26-slim

# Set working directory on the container
WORKDIR /app

# Install Dependencies first - cache will be used if these are unchanged
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the rest of the application code to the container
# use --chown to set ownership of the files to the non-root user
COPY --chown=node:node . .

# Switch to a non-root user for security
USER node

# Expose the port that the server will run on
EXPOSE 5000 

# Start the server
CMD ["node", "server.js"]
