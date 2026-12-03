# create-nest-docker

Create a NestJS API with Docker, automatic HTTPS, real-time updates, CI and
automated releases, ready for production. Based on the
[nest-docker](https://github.com/<your-account>/nest-docker) template.

```bash
npm create nest-docker@latest my-api
# or
pnpm create nest-docker my-api
# or
npx create-nest-docker my-api
```

Then:

```bash
cd my-api
make start
```

The first start generates the NestJS project inside Docker (a minute or two).
Open https://localhost/api, and the API docs at https://localhost/api/docs.

## Requirements

- Node.js 20 or later, only to run this command
- [Docker Desktop](https://docs.docker.com/desktop/), or Docker Engine with Compose 2.20+

## Options

| Option | Effect |
|---|---|
| `--ref <branch\|tag>` | Template version, e.g. `--ref v1.4.0` (default: `main`) |
| `--skip-git` | Do not initialize a git repository |

With npm, pass options after `--`: `npm create nest-docker@latest my-api -- --ref v1.4.0`.

## What it does

1. Downloads the template.
2. Creates `.env` from `.env.example`, with your project name.
3. Initializes a git repository and enables the commit message check.
4. Checks that Docker Compose is installed.

## License

MIT
