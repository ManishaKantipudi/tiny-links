# Tiny Links

A small full-stack URL shortener project: React + Vite on GitHub Pages, and a Java 21 / Spring Boot API with Hibernate and an in-memory H2 database. No accounts, editing, deletion, or persistent storage: restarting the API clears its links.

## How it works

1. The browser sends a URL to `POST /api/urls`.
2. The API validates it, creates a random seven-character code, and stores it in H2.
3. The UI shows the backend short link with a copy button.
4. Visiting `/{code}` redirects to the original URL.

Each short link lives only as long as the backend process. The API accepts only `http` and `https` destinations. The app does not currently include abuse controls or rate limiting, so keep that in mind before making the endpoint public.

## Run locally

Requirements: Java 21, Maven 3.6.3+, and Node.js 20.19+ or 22.12+.

Start the API:

```sh
cd backend
mvn spring-boot:run
```

Start the frontend in another terminal:

```sh
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend uses `http://localhost:8080` by default. Override it with `VITE_API_BASE_URL` when building the frontend.

## Test suites

```sh
cd frontend && npm test
cd backend && mvn test
```

The frontend tests cover successful link creation and a service connection error. The backend unit test covers code generation, persistence, and public short-link formatting.

## Docker

Build and run the API container:

```sh
cd backend
docker build -t tiny-links-api .
docker run --rm -p 8080:8080 \
  -e SHORTENER_PUBLIC_BASE_URL=http://localhost:8080 \
  -e FRONTEND_ORIGIN=http://localhost:5173 \
  tiny-links-api
```

Set `SHORTENER_PUBLIC_BASE_URL` to the public HTTPS API origin and `FRONTEND_ORIGIN` to the deployed Pages URL on the EC2 host. The container uses H2 in memory, so the database resets when the container restarts.

## GitHub Pages and EC2

The Pages workflow builds the `frontend` directory when changes land on `main`. It publishes the site only after the repository variable `VITE_API_BASE_URL` is set to the public API origin, such as `https://api.your-domain.example`; until then, the workflow only builds the frontend. The workflow derives the Pages base path from the repository name and enables Pages for GitHub Actions when the API URL is configured.

Run the backend Docker image on EC2 and configure:

- `SHORTENER_PUBLIC_BASE_URL`: the same public HTTPS API origin used by the frontend
- `FRONTEND_ORIGIN`: the exact Pages origin, such as `https://your-user.github.io`
- inbound network access for HTTPS through your reverse proxy

GitHub Pages serves over HTTPS, so the API also needs HTTPS for browsers to allow requests. A domain is optional for local development, but recommended for the public deployment because it gives the API a stable address and supports standard TLS certificate setup. You can decide on a domain after the app works locally.

The included `backend/Dockerfile` builds and runs the API. This starter does not provision AWS resources automatically; deploy the container to your EC2 instance and place a TLS-enabled reverse proxy in front of port 8080.
