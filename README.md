# Photo Album · Angular frontend

Browse, search, and manage a photo collection through an Angular single-page app. The gallery is public; signing in unlocks photo submission and editing actions backed by the NestJS API.

**Stack** · Angular 22.1 · TypeScript 6.0 · RxJS 7.8 · Angular Router · Angular Forms

[Backend repository](https://github.com/Cris0607/nestjs-album-api) · [Compatible backend feature branch](https://github.com/Cris0607/nestjs-album-api/tree/feature/swagger-testing-deployment)

## Project status

This guide describes `feature/production-deployment` at `77e9ff8` and documentation branches based on it. The default `main` branch still contains the initial Angular scaffold. The compatible backend implementation is on `feature/swagger-testing-deployment`.

### What you can try

1. Open the gallery and navigate between pages or search by photo title.
2. Register, sign in, and open **New photo**. Enter an image URL and the photo's metadata.
3. Change a rating as the photo owner or an administrator. Deletion requires an administrator.

The signed-in gallery exposes management controls. The API enforces ownership and role permissions and the UI reports rejected operations.

## How it works

```mermaid
flowchart LR
    Router[Angular Router] --> Pages[Gallery and account pages]
    Pages --> Services[Photo and authentication services]
    Services --> HTTP[HttpClient and JWT interceptor]
    HTTP --> API[NestJS REST API]
```

Angular signals track gallery state, including the current page and loading status. Services use `HttpClient` and RxJS for requests and error handling. The **`/fotos/nueva`** route uses `authGuard` to redirect signed-out visitors to `/login`. After login, the authentication service stores the JWT in `localStorage` and the HTTP interceptor attaches it as a bearer token. A `401` on a request made with a token clears the session.

| Path | Responsibility |
| --- | --- |
| [`src/app/pages/`](src/app/pages) | Gallery, registration, sign-in, and new-photo screens |
| [`src/app/core/`](src/app/core) | Authentication guard and HTTP interceptor |
| [`src/app/services/`](src/app/services) | Photo and authentication requests |
| [`src/app/models/`](src/app/models) | Types for photo data and paginated responses |
| [`src/environments/`](src/environments) | Build-time API base URLs |

## Run locally

Use Node.js **24.15 or newer in the 24.x line**, with npm. The repository declares npm 11.13.0. Run these commands from the frontend repository root and start a local test API on port 3000 before opening the gallery.

```sh
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). The development configuration calls `http://localhost:3000/api`. If you change either origin, update `apiUrl` in `src/environments/environment.development.ts` and align `CORS_ORIGIN` in the backend.

## Build and deploy

Configure `apiUrl` in `src/environments/environment.ts` to point to your deployed API, including the `/api` prefix. Angular embeds the URL at build time, so keep credentials out of both environment files. Register the final frontend origin in the API's CORS configuration.

Run `npm run build` and serve `dist/album-web/browser/` from a static host. Configure an `index.html` fallback for client-side routes so direct visits to paths such as `/login` work. The production file contains a Render API URL, but a live frontend demo is pending verification.

| Command | Purpose |
| --- | --- |
| `npm start` | Run the Angular development server |
| `npm run build` | Create the production build |
| `npm run watch` | Rebuild using the development configuration |
| `npm test -- --watch=false` | Run the Angular/Vitest suite with a simulated HTTP backend. |

The suite checks registration and automatic login, protected-route redirection, login feedback for rejected credentials or an unavailable API, and the gallery error state. For a browser check against a local test API, start the app in development mode and verify gallery pagination, registration, sign-in, and access to `/fotos/nueva` while signed out and signed in.

**Author** · [Cristhian Guamán](https://github.com/Cris0607)
