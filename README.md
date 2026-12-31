# fe260228

Practice English vocabulary, spelling, and conversation in a React app backed by a Hono API. PostgreSQL stores learning records and conversation checkpoints. MinIO serves course covers and avatars. Optional daily reports use Redis, BullMQ, and SMTP.

- [Web client](client/README.md) covers routes, browser configuration, mobile testing, and Storybook.
- [API server](server/README.md) covers endpoints, migrations, dictionary imports, reports, and deployment checks.

## Quick start

Run these commands from the repository root. Use Node.js 24 as specified in `.node-version` and pnpm 12.10.1 as pinned in `package.json`.

Prepare a writable PostgreSQL database and a MinIO instance. The repository includes course covers. To populate the dictionary, supply a UTF-8 ECDICT CSV file.

```sh
pnpm install --frozen-lockfile
cp -n client/.env.example client/.env
cp -n server/.env.example server/.env
openssl rand -hex 32
```

For a new environment, set `JWT_SECRET` in `server/.env` to the generated value. Keep existing secrets when updating an installation. Configure `DATABASE_URL`, the `MINIO_*` variables, and the model settings. Chat and daily reports require an OpenAI-compatible service. Readiness returns HTTP 503 when the model key is missing.

```sh
pnpm prisma:generate
pnpm db:deploy
pnpm db:seed
# Run this step if you placed ecdict.csv in the repository root.
pnpm word-book:import
pnpm dev
```

Open <http://localhost:5173>. Vite forwards `/api` to <http://localhost:3000>. Register and open **Courses** to practice spelling. Without dictionary entries, the catalog still works and practice lists are empty. The home page shows built-in examples if the vocabulary feed is empty or unavailable.

## Commands

Run `pnpm <script>` from the repository root. Run the installation command directly. **Use `pnpm run ci` for the full pipeline.** The built-in `pnpm ci` command in pnpm 12 reinstalls dependencies.

| pnpm script or command                   | Purpose                                                                           |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| install --frozen-lockfile                | Install workspace dependencies from the lockfile                                  |
| client:dev / server:dev / dev            | Start the web client, API, or both                                                |
| prisma:generate / prisma:validate        | Generate Prisma Client or validate the schema                                     |
| db:migrate / db:deploy / db:seed         | Create development migrations, apply migrations, or seed courses and covers       |
| db:status / db:diff / db:format          | Check migrations, compare the database with the schema, or format the schema      |
| word-book:import / word-book:import:prod | Import missing words from source or a production build                            |
| check                                    | Check types, lint, formatting, and the Prisma schema                              |
| typecheck / lint / format:check          | Run individual read-only checks                                                   |
| format / lint:fix / fix                  | Write formatting changes, apply lint fixes, or do both                            |
| test                                     | Run both Vitest suites                                                            |
| test:watch / test:coverage               | Watch both suites or generate server coverage                                     |
| test:postgres                            | Test learning transactions against a dedicated database using `TEST_DATABASE_URL` |
| verify                                   | Run checks followed by both test suites                                           |
| preview                                  | Preview `client/dist`                                                             |
| storybook / storybook:build              | Start Storybook or build the static site                                          |
| build / start                            | Build both packages or start the compiled API                                     |
| ci                                       | Run checks, tests, both builds, and the Storybook build                           |
| staging:smoke                            | Run read-only HTTP checks against the configured environment                      |

Prefix `dev`, `check`, `test`, `build`, or `ci` with `client:` or `server:` to target one package. For example, run `pnpm server:test` to test the API. You can also run `pnpm --filter server run <script>`.

| Alias                   | Script                            |
| ----------------------- | --------------------------------- |
| fmt / fmt:check / tc    | format / format:check / typecheck |
| dev:client / dev:server | client:dev / server:dev           |
| sb / smoke              | storybook / staging:smoke         |

Run `pnpm word-book:import "data/English words.csv" 2` from the repository root to use a relative path and two workers. Both importers resolve paths from the calling directory and also accept `CSV` and `WORKERS` as environment variables. Positional arguments take precedence.

The default CI pipeline runs without external services or real accounts. Verify migrations, object storage, chat streaming, and email delivery separately before release.

## Deployment and upgrades

Back up the database first. The dictionary migration enforces unique words and course identifiers and converts `frq` to an integer. Run the [pre-migration checks](server/README.md#pre-migration-checks) before upgrading. Sign-in accepts only scrypt password hashes. Arrange secure password resets for accounts with plaintext passwords.

Deploy both packages together. The client expects a numeric timestamp and an `ok` field in API responses. Update the `VITE_` environment variables before building.

Serve `client/dist` as a static site with an `index.html` fallback for client routes. Proxy `/api` separately and disable buffering for chat streams. `pnpm start` runs only the API. Use HTTPS, dedicated credentials, and rate limits for public endpoints in production.

## Project language

Use English for documentation, code comments, identifiers, UI copy, logs, and test descriptions. Keep Chinese or other CJK text where the product requires it, such as dictionary translations, or where a test specifically exercises CJK input or rendering.

[MIT](LICENSE) · hangtiancheng
