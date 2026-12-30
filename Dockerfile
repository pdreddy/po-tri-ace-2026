FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
RUN npm run build

# The server itself only needs Node built-ins.
FROM node:24-slim
ENV NODE_ENV=production TRIACE_FIREBASE=1
WORKDIR /app
COPY --from=build /app/package.json /app/firebase.config.json ./
COPY --from=build /app/core ./core
COPY --from=build /app/server ./server
COPY --from=build /app/public ./public
USER node
CMD ["node", "server/index.js"]
