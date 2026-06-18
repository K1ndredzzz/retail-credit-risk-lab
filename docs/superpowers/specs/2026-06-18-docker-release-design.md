# Docker Release Design

## Objective

Package Retail Credit Risk Strategy Lab as a single production container, publish the source repository to GitHub, publish versioned and floating image tags to Docker Hub, and prove that `docker compose up -d` starts a healthy deployment without embedding secrets in the image.

## Published Artifacts

- GitHub repository: `K1ndredzzz/retail-credit-risk-lab`
- Docker Hub repository: `fuzhouxing/retail-credit-risk-lab`
- Immutable release tag: `1.0.0`
- Floating convenience tag: `latest`
- Compose image reference: `fuzhouxing/retail-credit-risk-lab:1.0.0`

The Compose file pins `1.0.0` so a checkout remains reproducible. `latest` is published for manual use and discovery.

## Container Architecture

Use one Node 22 Alpine container. The existing Express server serves both the production `dist` directory and `/api` routes, so an additional reverse proxy would add operational complexity without improving this portfolio deployment.

The Dockerfile uses two stages:

1. `build`: install the locked dependency graph with `npm ci`, run tests, generate icon assets, and build the Vite application.
2. `runtime`: install production dependencies only and copy `dist`, `server`, TypeScript runtime configuration, and package metadata.

The runtime starts with `npm start`. The application binds to `0.0.0.0:5280` inside the container. The host port defaults to `5280` and can be overridden with `APP_PORT`.

## Runtime Configuration

Compose injects these variables at container start:

- `HOST=0.0.0.0`
- `PORT=5280`
- `NODE_ENV=production`
- `AI_BASE_URL`, optional
- `AI_API_KEY`, optional and server-only
- `AI_MODEL`, optional

Empty AI configuration is valid. The portfolio simulator remains available and the AI panel reports that the service is not configured.

No `.env` file, credential, access token, or local Docker configuration enters the build context. `.dockerignore` excludes local dependencies, Git metadata, environment files, test output, coverage, and internal profile material.

## Health and Operations

Add `GET /api/health`, returning HTTP 200 with a compact JSON body:

```json
{
  "status": "ok",
  "service": "retail-credit-risk-lab"
}
```

The Compose health check uses the Node runtime to fetch `http://127.0.0.1:5280/api/health`. The service uses `restart: unless-stopped` and does not mount source directories or persist application state.

## Compose Contract

`docker-compose.yml` contains one service named `app`:

- Image: `fuzhouxing/retail-credit-risk-lab:1.0.0`
- Port mapping: `${APP_PORT:-5280}:5280`
- Environment variables passed with empty-safe Compose interpolation
- Health check with bounded interval, timeout, and retries
- Restart policy: `unless-stopped`

Users can deploy without AI configuration:

```bash
docker compose up -d
```

Users can enable AI by creating `.env` from `.env.example` before running the same command.

## Release and Verification Flow

1. Add a route test that fails until `/api/health` exists.
2. Implement the health route and configurable bind host.
3. Add Dockerfile, `.dockerignore`, Compose, and deployment documentation.
4. Run unit tests, TypeScript build, dependency audit, and `docker compose config`.
5. Build `fuzhouxing/retail-credit-risk-lab:1.0.0` and tag the same image as `latest`.
6. Stop the local Node process occupying port 5280.
7. Run `docker compose up -d`, wait for healthy status, then verify the page and health endpoint.
8. Commit changes, merge the release branch into `main`, and rerun tests.
9. Push `main` to GitHub.
10. Push both Docker Hub tags.
11. Pull the immutable tag from Docker Hub and run Compose again to verify the published artifact.

If GitHub or Docker Hub is unreachable, retain the verified local commits and image, report the exact failed command, and do not claim publication succeeded.

## Out of Scope

- TLS termination and custom domains
- Kubernetes manifests
- Multi-architecture image builds
- Container registry automation or CI/CD workflows
- Persistent databases or volumes
