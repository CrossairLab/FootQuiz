FROM node:24-slim
WORKDIR /app
COPY . .
ENV NODE_ENV=production PORT=3000 FOOTQUIZ_DB=/app/storage/footquiz.sqlite
EXPOSE 3000
VOLUME ["/app/storage"]
CMD ["node", "server.js"]
