# A real create-analog app: the scaffolder runs at build time.
FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33
# create-analog runs `git init` even with --skipGit.
RUN apk add --no-cache git
# The template pins vite/vitest with "$ref" overrides that npm 10 cannot resolve, so use a published npm 11.
RUN npm install --ignore-scripts -g npm@11.21.1
WORKDIR /work
RUN chown node:node /work
USER node
RUN npm create analog@2.9.7 app -- --template latest --skipTailwind --analogSFC=false --skipGit </dev/null
WORKDIR /work/app
# The scaffold writes no lockfile, so `npm ci` cannot run.
RUN npm install --ignore-scripts
# Build here and serve the production server: the Vite dev server ran out of heap (~250 MB) bundling dependencies
# on the first request inside the memory limit `flisk up` gives a container, so Traefik never saw it healthy.
RUN npm run build
ENV NODE_ENV=production HOST=0.0.0.0
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 CMD nc -z 127.0.0.1 ${PORT:-3000} || exit 1
# The Nitro server (dist/analog/server/index.mjs) reads PORT and HOST.
CMD ["npm", "run", "preview"]
