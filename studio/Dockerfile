# Lumora Studio — one image for both the web app and the render/AI worker.
# Which one it runs is picked at start:
#   LUMORA_ROLE=web    -> syncs the DB schema, then `next start`
#   LUMORA_ROLE=worker -> render/AI worker (also the default on Railway, no settings needed)
FROM node:22-bookworm-slim

# FFmpeg (media analysis, posters, waveforms) + libraries Chrome Headless Shell needs for rendering
RUN apt-get update && apt-get install -y --no-install-recommends \
      ffmpeg openssl ca-certificates fonts-liberation \
      libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libgbm1 libasound2 libxrandr2 \
      libxkbcommon0 libxfixes3 libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2 libcups2 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

COPY . .
RUN npx next build

ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["sh", "scripts/start.sh"]
