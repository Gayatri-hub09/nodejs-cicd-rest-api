# Node.js CI/CD REST API

![CI/CD](https://github.com/<your-username>/nodejs-cicd-rest-api/actions/workflows/ci.yml/badge.svg)

A Task Manager REST API built with **Node.js and Express**, used as a showcase for a complete **CI/CD pipeline**: automated linting, testing with coverage gates, multi-stage **Docker** builds, image publishing to **GitHub Container Registry**, and one-click deployment to **AWS EC2**.

## Pipeline

```
 push / pull request
        |
        v
 +--------------------+     +------------------------+
 | Lint & Test        | --> | Build & Push Docker    |  (push only on main / tags)
 | Node 20 and 22     |     | image to GHCR          |
 | ESLint, Jest,      |     | tags: branch, semver,  |
 | coverage threshold |     | commit SHA             |
 +--------------------+     +------------------------+
        |
        v
 +--------------------+     +------------------------+
 | Container smoke    |     | Deploy to EC2 (manual) |
 | test: /health      |     | pull image via SSH,    |
 +--------------------+     | health-check, rollback |
                            +------------------------+
```

| Workflow | Trigger | What it does |
|---|---|---|
| `ci.yml` | push, PR | Lint and test on a Node 20/22 matrix, enforce coverage thresholds, build the Docker image, push to GHCR on `main` and tags, smoke-test the container |
| `deploy.yml` | manual | Pulls a chosen image tag on an EC2 instance over SSH, restarts the container and checks `/health` |
| `dependabot.yml` | weekly | Opens PRs for outdated npm packages, Actions and base images |

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check (status, uptime, version) |
| GET | `/api/tasks` | List tasks, optional `?completed=true\|false` |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create a task (`title` required, `description` optional) |
| PUT | `/api/tasks/:id` | Update `title`, `description` or `completed` |
| DELETE | `/api/tasks/:id` | Delete a task |

```bash
curl -X POST localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn CI/CD", "description": "Build a pipeline"}'
```

## Run locally

```bash
npm install
npm run dev          # start with auto-reload
npm run lint         # ESLint
npm test             # Jest + coverage
```

### With Docker

```bash
docker compose up --build
curl localhost:3000/health
```

## Docker image highlights

- **Multi-stage build** keeps dev dependencies out of the final image
- Runs as the **non-root `node` user**
- Built-in **HEALTHCHECK** against `/health`
- Alpine base image for a small footprint
- Build argument `APP_VERSION` sets the commit SHA reported by `/health`

## Set up the pipeline in your fork

1. Push this repo to GitHub. CI runs automatically.
2. Images appear under **Packages** as `ghcr.io/<your-username>/nodejs-cicd-rest-api`. In the package settings, make it public or give the server pull access.
3. To enable deployment, add these repository secrets: `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`. The EC2 instance needs Docker installed. Then run **Actions, Deploy to EC2, Run workflow**.
4. Release a version with `git tag v1.0.0 && git push --tags` to publish a semver-tagged image.

## Project structure

```
src/
  app.js            Express app (helmet, JSON parsing, error handling)
  server.js         Entry point with graceful shutdown
  routes/tasks.js   CRUD routes
  middleware/       Request validation
  store.js          In-memory data store
tests/              Jest + Supertest tests
Dockerfile          Multi-stage production image
.github/workflows/  ci.yml, deploy.yml
```

## Possible improvements

- Replace the in-memory store with MongoDB or PostgreSQL
- Add JWT authentication
- Provision the EC2 host with Terraform
- Add Trivy image vulnerability scanning to the pipeline

## License

MIT
