# expects the client submodule at ./CompCube-Client
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN test -d CompCube-Client/src || (echo "CompCube-Client submodule is missing, run git submodule update --init" && exit 1)
RUN npm run build && npm prune --omit=dev


FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

COPY --from=build /app/build ./build
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
	CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1

CMD ["node", "build"]
