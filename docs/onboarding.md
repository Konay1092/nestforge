# Your first authenticated request with NestForge

Build a local API called `trail-api`. You’ll check that its worker is running, see a protected route return 401, then sign in and get a 200 from the same route. No cloud account, mail server or AWS credentials are needed.

Use **Git, Node.js 22, curl and Docker Compose v2** with a running Docker engine. These commands assume Bash or Zsh and a free port 4100. Start in an empty parent directory. Use a fresh Compose project, not an existing database.

## 1. Generate the app

```sh
git clone --depth 1 --branch v0.1.0-rc.1 https://github.com/Konay1092/nestforge.git
node nestforge/cli/create.cjs trail-api --yes --port 4100 --swagger
cd trail-api
```

Git checks out the release tag, so a detached HEAD notice is expected. The generator uses Node’s built-in modules. The starter checkout and your app are sibling directories. Make application changes in **trail-api**.

The CLI generates separate database, Redis and JWT secrets in an ignored `.env`. Keep this file private. The `--swagger` flag turns on documentation for this local exercise. Upload routes and GitHub CI remain off.

## 2. Start the stack and verify it

```sh
docker compose build api
docker compose up -d --no-build --wait
docker compose ps -a
curl -fsS http://localhost:4100/health/ready
docker compose exec -T api node < test/stack.cjs
```

Expected readiness response

```json
{"status":"ready"}
```

PostgreSQL, Redis and the API should be healthy. The migration container should show **Exited (0)** because its job is complete. The last command runs inside the API container. It checks the probes, Swagger configuration and a recent completed BullMQ job. Allow up to 75 seconds for the worker check.

## 3. See what authentication protects

```sh
curl -sS -o /dev/null -w '%{http_code}\n' http://localhost:4100/api/auth/profile
```

Expect **401**. The API is responding and requires a bearer token. A successful readiness check alone cannot tell you that.

## 4. Seed a disposable administrator

The default seed creates permissions and settings without creating a user. Run this once on the fresh tutorial database. Keep this terminal open for the next step.

```sh
export SEED_ADMIN_EMAIL=trail@example.com
export SEED_ADMIN_PHONE=+12025550123
export SEED_ADMIN_PASSWORD="$(node -p "require('node:crypto').randomBytes(24).toString('hex')")"
docker compose exec -T -e SEED_ADMIN_EMAIL -e SEED_ADMIN_PHONE -e SEED_ADMIN_PASSWORD api node dist/seeders/seed.js
```

The password stays out of your command history. If you sign in again later, use the original credentials. Reseeding an existing email does not replace its password. Use a password manager for any account you intend to keep.

## 5. Sign in and read your profile

Run this in the same shell. The script passes the token directly to the second request and prints only the status and fictional email.

```sh
node --input-type=module <<'JS'
const base = 'http://localhost:4100/api/auth'
const login = await fetch(base + '/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: process.env.SEED_ADMIN_EMAIL,
    password: process.env.SEED_ADMIN_PASSWORD
  })
})
if (!login.ok) throw new Error('Login returned ' + login.status)
const { data } = await login.json()
if (!data.accessToken) throw new Error('Expected a fresh account without 2FA')
const profile = await fetch(base + '/profile', {
  headers: { Authorization: 'Bearer ' + data.accessToken }
})
if (!profile.ok) throw new Error('Profile returned ' + profile.status)
console.log(profile.status, (await profile.json()).data.email)
JS
unset SEED_ADMIN_EMAIL SEED_ADMIN_PHONE SEED_ADMIN_PASSWORD
```

Expected output is `200 trail@example.com`. Open [Swagger UI](http://localhost:4100/docs) to inspect the login request and the other routes. The login response includes credentials. Keep it out of screenshots and issue reports.

## 6. Make a small change

In the generated app, open `src/app.service.ts`. Change the greeting returned by `getWelcomeMessage()`, rebuild with `docker compose build api`, then run `docker compose up -d --no-build --wait` and `curl http://localhost:4100/`. Update the matching assertions in `test/app.e2e-spec.ts`. Run `npm ci` and `npm run verify` from the generated directory to check your changes.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Destination already exists | Use a new directory name. The CLI will not overwrite files. |
| Port 4100 is busy | Change PORT in the generated .env file before startup and use that port in every host URL. The container still listens on 3000. |
| Startup fails | Run `docker compose ps -a` and `docker compose logs --tail 40 migrate api`. Confirm Docker is running and that you are in trail-api. |
| Readiness returns 503 | Check PostgreSQL, Redis and the worker. Compare with `GET /health/live`, which only checks the HTTP process. |
| Login returns 401 | Check that seeding succeeded and that the same shell still has the original credentials. Do not print them. |
| Swagger returns 404 | Confirm SWAGGER_ENABLED=true in .env and rerun `docker compose up -d --no-build --wait`. |

## Stop and share feedback

Run `docker compose down` in trail-api. Named volumes retain the data. For a **permanent reset of only this disposable tutorial project**, first confirm the project with `docker compose ps -a`, then use `docker compose down --volumes`. That deletes its PostgreSQL and Redis data.

If a step failed, [report the step](https://github.com/Konay1092/nestforge/issues/new?template=bug.yml) with your OS, Node and Compose versions, expected result and redacted error. Never include .env contents, tokens or personal data. Follow [SECURITY.md](../SECURITY.md) for sensitive reports.
