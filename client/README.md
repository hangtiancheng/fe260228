# Web client

[Project overview](../README.md) · [API and deployment](../server/README.md)

The client uses React 19, TypeScript, and Vite 7. After installing dependencies, run `pnpm client:dev` from the repository root and open <http://localhost:5173>. Start `pnpm server:dev` in a second terminal for live data. Vite proxies `/api` to port 3000.

The browser stores the session and theme in the current origin’s `localStorage`. If storage is unavailable, both settings last only for the current page session.

## Build configuration

Copy `client/.env.example` to `client/.env`. Restart Vite after changes and rebuild production assets. **All `VITE_` values are visible to the browser.** Keep database credentials, JWT secrets, SMTP passwords, and model keys on the server.

| Variable                | Default      | Purpose                                                                                |
| ----------------------- | ------------ | -------------------------------------------------------------------------------------- |
| VITE_BASE_URL           | /api/v1      | API prefix. Prefer a same-origin path without a trailing slash.                        |
| VITE_REQUEST_TIMEOUT_MS | 50000        | Timeout in milliseconds for ordinary HTTP requests.                                    |
| VITE_ROUTER_PROVIDER    | react-router | Set to `tanstack` to use TanStack Router.                                              |
| VITE_STORE_PROVIDER     | zustand      | Set to `jotai` for session state.                                                      |
| VITE_SWR_PROVIDER       | swr          | Set to `tanstack` to use the TanStack Query provider.                                  |
| VITE_SOCKET_BASE_URL    | Empty        | Optional external Socket.IO service. The bundled API has no Socket.IO endpoint.        |
| VITE_MOCKS              | false        | Set to `true` in development to mock `/api/v1/word-marquee` with MSW.                  |
| VITE_SENTRY_DSN         | Empty        | Enable production monitoring with a separate collector. Session recording is disabled. |

## Routes and data flow

| Route                             | Behavior                                                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `/`                               | Home page, sign-in, and registration                                                                                     |
| `/word-book/index`                | Search and combine exam filters. Results show 12 entries per page after a 300 ms debounce.                               |
| `/courses/index`                  | Browse courses and covers.                                                                                               |
| `/courses/learn/:courseId/:title` | Sign in and spell each word in order. Save the completed batch to record mastery.                                        |
| `/chat/index`                     | Sign in to load role-specific history and stream replies over SSE. Voice input, search, and reasoning mode are optional. |
| `/setting/index`                  | Edit the profile, avatar, and daily report schedule. Save after uploading an avatar.                                     |

`src/app` handles routing, layout, and service injection. `src/features` contains page behavior. `src/shared/api` validates responses, and `src/shared/realtime` handles server-sent events (SSE) and optional Socket.IO connections.

Chat uses a bearer token to identify the user. Omit the user ID from the message body. HTTP and SSE requests share a token refresh queue. Speech recognition and playback depend on browser support and permissions.

After upgrading MSW, run `pnpm exec msw init public` from `client` and commit the matching worker. Keep `server/prisma/assets` available when building Storybook because it supplies sample course covers.

## Mobile and interaction checks

Use Tailwind CSS 4 utilities for layout. Theme variables, base borders, and marquee keyframes live in `src/index.css`. Small screens and touch devices use native scrolling. The sign-in and registration dialog scrolls and hides its animation on small screens.

1. Open every route above at 320 × 568, 390 × 844, 667 × 320, and 768 × 1024. Check navigation, long words, pagination, and chat code blocks for page-wide horizontal scrolling.
2. Open sign-in from the home page and switch to registration. Check that the submit button remains reachable with the on-screen keyboard open. Email is optional.
3. Start a course. Enter letters and use Backspace to correct a mistake. Finish the batch, select **Practice next batch**, and verify the mastery count and streak.
4. Send a chat message and switch roles. Check that previous replies stay in the original conversation. Verify that retry is available after an `error` event or a disconnect before `done`.
5. Choose an avatar in settings. Save should remain disabled during upload. Reset should ignore pending upload results. Enabling daily reports requires a valid email address and delivery time.

## Checks and deployment

Run these commands from `client`.

| Command                               | Purpose                                                  |
| ------------------------------------- | -------------------------------------------------------- |
| pnpm check                            | Run TypeScript, ESLint, and Prettier checks              |
| pnpm lint:fix / pnpm format           | Apply ESLint fixes or Prettier formatting                |
| pnpm test / pnpm test:watch           | Run the jsdom suite once or in watch mode                |
| pnpm storybook / pnpm storybook:build | Serve Storybook on port 6006 or build `storybook-static` |
| pnpm build / pnpm preview             | Type-check and build `dist` or preview an existing build |

`pnpm verify` runs checks and tests in sequence. `pnpm run ci` also builds the site and Storybook. `pnpm fix` writes changes. See the [workspace commands](../README.md#commands) for aliases.

Routes load on demand. Retain older assets during deployments so open browser tabs can still load them. Preserve `/api` when proxying requests. For cross-origin requests, configure the gateway to handle preflight requests and allow the client origin, `Authorization`, and `Content-Type`. If API requests return HTML, check whether the static host sends them to `index.html`.

Serve public MinIO assets over HTTPS for HTTPS sites. Enable telemetry only with a configured collector and in accordance with your privacy requirements.
