# create-analog

**Stack:** a real `create-analog` app (Angular)

**Notes:** scaffolder runs at build time; installs npm 11.21.1 because the template's `$vite`/`$vitest` overrides fail on npm 10; `npm install` because the scaffold has no lockfile; installs git because create-analog runs `git init` even with `--skipGit`; production build served by the Nitro server (`npm run preview`), which reads `PORT` and `HOST`; the Vite dev server ran out of memory under `flisk up`

Flisk bring-your-own template. The container contract is in [docs/byo.md](https://github.com/flisk-sh/flisk-cli/blob/main/docs/byo.md).

## Check it

CI runs two checks on every pull request: `verify` builds the image, runs it with `PORT=4000` and expects HTTP 200 on `/`;
`e2e` registers it in a throwaway Flisk project, runs `flisk up`, and expects HTTP 200 through Traefik. To build it yourself:

```bash
docker build -t template . && docker run --rm -e PORT=4000 -p 4000:4000 template
```

The Dockerfile pins the scaffolder at `npm create analog@2.9.7`. To bump it, check the current release with `npm view create-analog version`, update that one version and run the build above. CI rejects any `@latest` in the Dockerfile.

## Use it in a Flisk project

This repo already includes a [`service.json`](service.json) that registers the resource as `analog-app`, so Flisk picks it up automatically when this folder is inside a Flisk project.

```bash
# from the folder that contains this template
flisk up
```

To add a second copy of this template in the same Flisk project, register it under a different resource name:

```bash
flisk resource analog-app-copy --type bring-your-own --stack shop --dockerfile ./Dockerfile --yes
```

Use a resource name that is unique across Flisk projects sharing one Docker daemon.

After `flisk up`, open the URL printed by `flisk status` (for a web UI like this template it is the host-root URL, not `/api/analog-app`).
