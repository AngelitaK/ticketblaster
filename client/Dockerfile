# Use an official Node.js runtime as a parent image
FROM node:lts-alpine3.19

# Set the working directory in the container to /app
WORKDIR /app

# Copying required files in the project
COPY public public
COPY src src
COPY package.json .
COPY index.html .
COPY tsconfig.json .
COPY tsconfig.node.json .
COPY tsconfig.paths.json .
COPY vite.config.ts .

# Installing dependencies
RUN apk add curl
RUN npm install

# Starting the application
ENTRYPOINT ["sh", "-c", "npm run dev"]
