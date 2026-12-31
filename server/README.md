# API server

[Project overview](../README.md) · [Web client](../client/README.md)

Install the locked dependencies from the repository root. Run the commands below from `server`. Copy `.env.example` to `.env` and configure the service connections. Use `pnpm dev` to start the tsx watcher. For production, run `pnpm build` followed by `pnpm start`. Keep the runtime dependencies, environment settings, and all files in `dist`, including the dictionary import worker.

## Configuration

| Variables                                               | Purpose                                                                                                                   |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| NODE_ENV / PORT / LOG_LEVEL                             | Choose `development`, `test`, or `production`. The default port is 3000 and the default log level is `info`.              |
| DATABASE_URL                                            | PostgreSQL connection string shared by Prisma and LangGraph. The first chat connection needs permission to create tables. |
| JWT_SECRET                                              | Required. Generate at least 32 characters with `openssl rand -hex 32`. Users must sign in again after rotation.           |
| MINIO_ENDPOINT / MINIO_PORT / MINIO_USE_SSL             | Storage hostname without a protocol, port, and TLS switch.                                                                |
| MINIO_ACCESS_KEY / MINIO_SECRET_KEY / MINIO_BUCKET      | Storage credentials and avatar bucket. Course covers use a separate `course` bucket.                                      |
| MINIO_PUBLIC_URL                                        | Optional browser-accessible asset prefix. Defaults to the configured storage origin.                                      |
| AI_PROVIDER / OPENAI_BASE_URL / OPENAI_API_KEY          | Use `openai` with a compatible endpoint. Include the API version path in the base URL and supply the service key.         |
| OPENAI_MODEL / OPENAI_REASONING_MODEL                   | Model names for standard and reasoning modes. Choose models available to your account.                                    |
| BOCHA_ENABLED / BOCHA_SEARCH_URL / BOCHA_API_KEY        | Enable web search and configure its HTTP(S) endpoint and key.                                                             |
| EMAIL_ENABLED / EMAIL_HOST / EMAIL_PORT / EMAIL_USE_SSL | Enable daily reports and configure SMTP. The example uses implicit TLS on port 465.                                       |
| EMAIL_USER / EMAIL_PASSWORD / EMAIL_FROM                | SMTP username, password, and sender address. Required when reports are enabled.                                           |
| REDIS_HOST / REDIS_PORT / REDIS_PASSWORD                | Queue connection settings and optional password. The queue starts only when email is enabled.                             |
| STAGING_BASE_URL / STAGING_SMOKE_TIMEOUT_MS             | Service origin for smoke tests and per-request timeout in milliseconds. The timeout defaults to 5000.                     |

Boolean settings accept `1`, `0`, `true`, and `false`. Replace example credentials before deployment. Use dedicated buckets for avatars and course covers. The server enables public object reads when it creates these buckets. Configure read policies yourself for existing buckets. **Uploaded avatars are public.**

Log levels are `silent`, `fatal`, `error`, `warn`, `info`, `debug`, and `trace`. Set `NODE_ENV=production` for structured logs. Request logs include the method, path, request ID, status, and duration. Application logs may contain user or visitor IDs. Restrict access and set a retention period.

## Migrations and data

For a fresh database, run the following commands with PostgreSQL and MinIO available. The last step requires an ECDICT file.

```sh
pnpm prisma:validate
pnpm prisma:generate
pnpm db:deploy
pnpm db:seed
pnpm word-book:import ../ecdict.csv 4
```

Use `pnpm db:status` to inspect migration status. `pnpm db:diff` compares the database with the Prisma schema without writing changes and exits with code 2 if they differ. `pnpm db:format` formats the schema.

During development, create migrations with `pnpm db:migrate`. Review the SQL, regenerate Prisma Client, and commit the migration and `src/generated/prisma` together. Apply existing migrations with `pnpm db:deploy` in production.

LangGraph manages four tables in the `public` schema, namely `checkpoint_blobs`, `checkpoint_migrations`, `checkpoint_writes`, and `checkpoints`. The `externalTables` setting in `prisma.config.ts` excludes them from Prisma migrations. Include all four in backups.

### Pre-migration checks

Back up existing data before upgrading. Run these queries **before the dictionary migration**, while `frq` is still a text column. If they return rows, merge duplicate entries while preserving `WordBookRecord` references and correct invalid ranks. Avoid deleting rows referenced by learning records.

```sql
SELECT word, count(*) FROM "WordBook" GROUP BY word HAVING count(*) > 1;
SELECT value, count(*) FROM "Course" GROUP BY value HAVING count(*) > 1;
SELECT id, frq FROM "WordBook"
WHERE CASE WHEN trim(frq) ~ '^[0-9]+$' THEN trim(frq)::numeric > 2147483647
           ELSE trim(frq) <> '' END;
```

### Course and dictionary imports

`db:seed` creates or updates eight courses by identifier and overwrites covers with matching filenames. Supply a UTF-8 CSV with these required header names in any order. Extra columns are allowed. Each header must be unique.

```text
word,phonetic,definition,translation,pos,collins,oxford,tag,bnc,frq,exchange
```

The importer accepts a file path followed by a worker count from 1 to 16. By default it reads `ecdict.csv` from the repository root and selects up to four workers. After building, run `pnpm word-book:import:prod ../ecdict.csv 4` to use the compiled importer.

Each batch contains up to 2,000 rows. Quoted fields may contain commas and newlines. Frequency ranks (`frq`) are decimal integers from 1 to 2,147,483,647. Blank values and zero mean unknown. The importer skips exact matches on `word`. Committed batches survive failures, so you can correct the input and rerun the import.

## HTTP API

All routes use the `/api/v1` prefix. JSON responses contain `ok`, `code`, `message`, `timestamp`, and `data`. The timestamp is numeric. Errors set `ok` to `false`. Invalid input returns HTTP 400, unique key conflicts return 409, and oversized bodies return 413. The body limit is 128 KiB for ordinary requests and 6 MiB for avatar uploads.

Send `Authorization: Bearer <accessToken>` on authenticated requests. Access tokens last one day and refresh tokens last seven days.

| Method and path           | Access    | Inputs and results                                                                                                                   |
| ------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| GET /health               | Public    | Process liveness                                                                                                                     |
| GET /ready                | Public    | Dependency status. Returns 503 when unavailable.                                                                                     |
| POST /user/register       | Public    | `name`, `phone`, `password`, and optional `email`. Returns the profile and token pair.                                               |
| POST /user/login          | Public    | A mainland China mobile number in `phone` and a 6–64 character `password`                                                            |
| POST /user/refresh-token  | Public    | Exchange `refreshToken` for a new token pair.                                                                                        |
| POST /user/update-user    | Signed in | `name`, `email`, `address`, `avatar`, `bio`, `isTimingTask`, `timingTaskTime`                                                        |
| POST /user/upload-avatar  | Signed in | Multipart `file` containing JPEG, PNG, or WebP data up to 5 MiB                                                                      |
| GET /word-marquee         | Public    | Up to 18 words with phonetics and translations                                                                                       |
| GET /word-book            | Public    | `page` starts at 1. `pageSize` defaults to 12 and allows up to 100. `word` matches substrings. All supplied exam filters must match. |
| GET /course/list          | Public    | Course catalog, covers, and prices                                                                                                   |
| GET /learn/word/:id       | Signed in | Up to ten unmastered words for the course ID, ordered by frequency rank                                                              |
| POST /learn/word/master   | Signed in | Send 1–10 entries in `wordIds`. Returns `wordNumber` and `dayNumber` after transactional deduplication.                              |
| GET /ai/prompt/list       | Public    | Conversation modes with `id`, `role`, and `label`                                                                                    |
| GET /ai/chat/history      | Signed in | Query by `role` for the current account’s history.                                                                                   |
| POST /ai/chat             | Signed in | `role`, `content`, and optional `deepThink` and `webSearch`. SSE chunks have type `chat` or `reasoning`.                             |
| POST /tracker/uv          | Public    | `anonymousId` and optional `browser`, `os`, and `device`. Returns `visitorId`.                                                       |
| POST /tracker/update-uv   | Signed in | Link `visitorId` and `anonymousId` to the current account.                                                                           |
| POST /tracker/pv          | Public    | `visitorId`, `url`, `path`, and optional `referrer`                                                                                  |
| POST /tracker/event       | Public    | `visitorId`, `event`, and optional `payload` and `url`                                                                               |
| POST /tracker/performance | Public    | `visitorId` and nonnegative metrics `fp`, `fcp`, `lcp`, `inp`, `cls`                                                                 |
| POST /tracker/error       | Public    | `visitorId`, `error`, `message`, and optional `stack` and `url`                                                                      |

### Learning and profiles

Exam filters accept `true` or `false` for `gk`, `zk`, `gre`, `toefl`, `ielts`, `cet6`, `cet4`, and `ky`.

The server serializes saves for each user. Repeating a submission leaves the mastery count unchanged. When an existing record becomes mastered, the report uses the new mastery time. `dayNumber` counts consecutive server-local calendar days through the most recent day with newly mastered words. Multiple batches on the same day count once. After a missed day, the next new mastery starts a streak of one.

Profile updates accept only the listed fields. Set `avatar` to an HTTP(S) URL or `null`. While reports are enabled, the profile must have both an email address and a delivery time. You can clear both when disabling reports.

### Chat and data handling

Chat input allows up to 16,000 characters. A missing model key returns 503. A failed search request returns 502. The server limits streaming generation to 180 seconds. A successful stream ends with `done`. Treat an `error` event or a disconnect before `done` as an incomplete response.

Conversation checkpoints include search context. The history endpoint displays the original question. Chat, search, and reports send relevant text to configured providers. Apply rate and request size limits at the gateway. Keep credentials and sensitive personal information out of analytics events.

## Daily reports

Use Redis 6.2 or later where possible and keep `TZ` consistent across replicas. Process pending jobs from older versions before upgrading because new jobs include delivery dates and times.

When email is enabled, the server scans at local midnight for subscribers with an email address, a delivery time, and words mastered during the previous calendar day. It uses up to 100 of the most recent words to generate each report and schedules delivery for that day at `HH:mm` or `HH:mm:ss`.

Before sending, the worker checks the date, subscription, address, and time again. Changing the address or time skips the original delivery. The new settings take effect at the next scan. Jobs allow up to three attempts. Keep the service running at midnight because missed scans do not run automatically later.

## Verification and operations

`pnpm check` runs TypeScript, Biome, and Prisma validation. Use `pnpm test` for a single run, `pnpm test:watch` for watch mode, and `pnpm test:coverage` for coverage. `pnpm run ci` also builds the server.

### PostgreSQL integration test

Use a dedicated test database. The test creates a temporary user and two words, then cleans up its records. It checks rollback after a foreign key failure, promotion of an unmastered word, and five concurrent submissions of the same batch.

```sh
export TEST_DATABASE_URL=postgresql://test_user:test_password@127.0.0.1:5432/fe26_test
DATABASE_URL="$TEST_DATABASE_URL" pnpm db:deploy
pnpm test:postgres
```

### Smoke tests and troubleshooting

Run `pnpm staging:smoke` to check liveness, readiness, conversation roles, courses, and dictionary responses. Readiness checks PostgreSQL, the avatar bucket, AI configuration, and Redis when reports are enabled. Verify model responses and SMTP delivery separately.

- Check `/api/v1/health` first, then `/api/v1/ready`. A failed probe or a probe that exceeds four seconds causes a 503 response. Match the `x-request-id` response header to request logs.
- For missing images, check `MINIO_PUBLIC_URL` and bucket policies from the browser’s network.
- For missing reports, check the server time zone, the previous day’s mastery timestamps, subscription settings, Redis jobs, and SMTP logs in that order.
- On `SIGINT` or `SIGTERM`, the server stops accepting connections and closes the queue and database connections. The shutdown grace period is 30 seconds.
