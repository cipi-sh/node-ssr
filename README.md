<div align="center">

<a href="https://cipi.sh">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cipi.sh/brand/cipi-logo-dark.svg">
    <img src="https://cipi.sh/brand/cipi-logo.svg" alt="Cipi" height="48">
  </picture>
</a>

# Cipi Blog · Next.js SSR

**A small blog rendered on the server by [Next.js](https://nextjs.org) and deployed by [Cipi](https://cipi.sh) on your own Ubuntu VPS.**

A Node process behind Nginx with blue/green releases, MariaDB, and a seeder that fills the blog with demo posts and fake news.

</div>

---

## The same blog, eight stacks

This repository is one of eight editions of the **same application**: the same pages, the same [shadcn/ui](https://ui.shadcn.com) look, the same demo posts and — where there is an admin area — the same admin account. Each is built on a different stack and deployed by [Cipi](https://cipi.sh) on a plain Ubuntu VPS.

| Edition | Stack | What it shows |
| --- | --- | --- |
| [laravel-php](https://github.com/cipi-sh/laravel-php) | Laravel · PHP-FPM | The classic: zero-downtime releases, queue, scheduler |
| [laravel-octane](https://github.com/cipi-sh/laravel-octane) | Laravel · Octane on FrankenPHP | An app kept in memory, with PHP-FPM as a safety net |
| [laravel-jit](https://github.com/cipi-sh/laravel-jit) | Laravel · PHP JIT | The JIT turned on for one app, with a CPU benchmark |
| [laravel-rust](https://github.com/cipi-sh/laravel-rust) | Laravel for Rust | A compiled binary, switched blue/green |
| [laravel-go](https://github.com/cipi-sh/laravel-go) | Laravel for Go | A compiled binary, switched blue/green |
| [symfony](https://github.com/cipi-sh/symfony) | Symfony | Doctrine migrations, Messenger, zero-downtime releases |
| [wordpress](https://github.com/cipi-sh/wordpress) | WordPress (Bedrock) | WordPress from Git, with the Cipi page cache |
| **[node-ssr](https://github.com/cipi-sh/node-ssr)** | **Next.js (SSR)** | **A Node server, blue/green, with a seeder** |

## What's inside

- **Server-side rendering on every request** — the home page and each post are rendered by React Server Components on the server, reading MariaDB at request time. With Next.js 16's Cache Components, the static shell (header, footer, title) is sent at once and the posts stream in the same response.
- **No admin area, on purpose** — this edition shows a Node server app on Cipi. Its content comes from a **seeder**: `npm run db:seed` writes the demo posts every edition shares, `npm run db:seed:fake` adds 24 fake news posts made with [Faker](https://fakerjs.dev).
- **The runtime on screen** — the footer says which stack served the page: Next.js, Node.js and React versions.
- **A health route** — `/api/up` answers `200` when the database answers: Cipi waits for it before it moves traffic to a new release.
- **Stack** — Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4 with [shadcn/ui](https://ui.shadcn.com) components, MariaDB through `mysql2`.
- **Server settings in Git** — [`cipi.yml`](cipi.yml).
- **CI/CD** — [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): lint, types, a real build against MariaDB and a check of the rendered pages, then a deploy to your Cipi server from `main`.

---

## Run it on your computer

### What you need

| Tool | Version |
| --- | --- |
| Node.js | 22.18+ or 24 |
| MariaDB | 10.11+ (or MySQL 8) |

### Step by step

```bash
# 1. Get the code
git clone https://github.com/cipi-sh/node-ssr.git cipi-blog
cd cipi-blog

# 2. Create a database
mysql -u root -p -e "CREATE DATABASE blog CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"

# 3. Configure the app
cp .env.example .env
#    then edit DATABASE_URL in .env, e.g. mysql://root:secret@127.0.0.1:3306/blog

# 4. Install, create the table, seed
npm install
npm run db:migrate
npm run db:seed            # the demo posts
npm run db:seed:fake       # …and 24 fake news posts, if you want more pages

# 5. Start it
npm run dev
```

Open <http://localhost:3000>.

### The scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` / `npm start` | Production build and server |
| `npm run cipi:build` | What Cipi runs at every deploy: `db:migrate`, then `next build` |
| `npm run db:migrate` | Creates the `posts` table if it is missing ([`scripts/migrate.mjs`](scripts/migrate.mjs)) |
| `npm run db:seed` | Writes the demo posts of [`data/posts.json`](data/posts.json); run it again to restore them |
| `npm run db:seed -- --fake=50` | The demo posts plus 50 fake news posts |
| `npm run db:seed -- --fresh` | Empties the table first |
| `npm run lint`, `npm run types:check` | ESLint and TypeScript |

---

## Deploy it with Cipi

This takes a fresh Ubuntu VPS to a live blog with HTTPS. Commands that start with `sudo cipi` run **on the server**, over SSH.

### 1. A server with Cipi

You need a fresh **Ubuntu 24.04 or 26.04** server (a real VM, not a container), ports 22, 80 and 443 open, and a domain whose `A` record points at it.

```bash
ssh root@your-server
wget -O - https://cipi.sh/setup.sh | bash
```

The install takes about ten minutes. From then on, connect as the `cipi` user and run every command with `sudo cipi …` ([installation guide](https://cipi.sh/docs/installation)).

### 2. Create the app

Point `blog.example.com` (your domain) at the server, then:

```bash
sudo cipi app create --user=blog --domain=blog.example.com \
    --repository=https://github.com/cipi-sh/node-ssr.git \
    --node=ssr --framework=next --node-version=24 \
    --build="npm run cipi:build" --health-path=/api/up \
    --db=blog
```

| Flag | Why |
| --- | --- |
| `--node=ssr --framework=next` | A Node server app: Nginx proxies to a Next.js process on localhost, with blue/green releases. The preset starts it with `npx next start -H 127.0.0.1` |
| `--node-version=24` | The Node major of the app (22 or 24) |
| `--build="npm run cipi:build"` | Creates or checks the table, then builds: a new release never starts on a database it doesn't know |
| `--health-path=/api/up` | The route a new release must answer before it gets traffic |
| `--db=blog` | A database made with the app, linked to it (snapshots, backups). Its password is shown once |
| `--repository` | This repository. A public repository given by its `https://` address needs no deploy key. For your fork, use its SSH address and add the key Cipi prints (`sudo cipi deploy blog --key`) as a read-only deploy key |

**Save the summary**: the database password is shown once.

### 3. Tell the app where its database is

A Node app reads its settings from `~/shared/.env`, linked into every release. Put the database there:

```bash
sudo cipi app env blog --set=DATABASE_URL=mysql://blog:THE_PASSWORD@127.0.0.1:3306/blog
```

(`sudo cipi app env blog` with no flag opens the file in an editor.) The build reads it too: it runs the migration.

### 4. Deploy

```bash
sudo cipi deploy blog
```

What happens:

1. **Clone** the commit into `~/releases/N`, with `.env` linked in.
2. **Install** — `npm ci`, from `package-lock.json`.
3. **Build** — `npm run cipi:build`: the `posts` table is created if it is missing, then `next build`.
4. **Start** — the new release starts on the idle slot (blue or green), on a port of its own.
5. **Health check** — `/api/up` must answer within 60 seconds. Only then is Nginx pointed at the new slot; the old one finishes its requests and stops. If it never answers, it is stopped and the old release keeps serving.

### 5. HTTPS

```bash
sudo cipi ssl install blog
```

### 6. Seed the blog

```bash
sudo cipi app run blog npm run db:seed        # the demo posts
sudo cipi app run blog npm run db:seed:fake   # and 24 fake news posts
```

`cipi app run` runs an allowlisted command as the app's user, in the release being served. Open `https://blog.example.com`.

### 7. Server settings from `cipi.yml`

[`cipi.yml`](cipi.yml) keeps this app's server settings in Git: the framework preset, the Node version, the build and start commands, the health route, how many releases to keep and a database snapshot before each deploy.

```bash
sudo cipi yml validate blog
sudo cipi yml plan blog      # shows what would change
sudo cipi yml apply blog     # applies it, all or nothing
sudo cipi yml auto blog on   # from now on, after every successful deploy
```

To have Cipi probe `/api/up` every five minutes and roll back an unhealthy release by itself, uncomment the `health:` block with your domain.

---

## Deploy from GitHub Actions

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs the tests on every push and pull request, and deploys `main` to your Cipi server once they pass:

| Job | When | What |
| --- | --- | --- |
| **Next.js** | every push and pull request | `npm ci`, ESLint, TypeScript, `npm run cipi:build` and the seeder against a MariaDB service, then the home page, pagination, a post and a draft are fetched from the running server |
| **Deploy with Cipi** | pushes to `main` (and *Run workflow*), after the tests | asks your server to deploy, checks the health URL, rolls back if the new release does not answer |

The deploy job is **skipped until you configure it**, so forks and pull requests stay green. The server still does the build: CI gives the order and waits for the result. The script it runs is [`.github/cipi-deploy.sh`](.github/cipi-deploy.sh).

### 1. Choose how CI reaches the server

| | API (recommended) | SSH |
| --- | --- | --- |
| The secret can | deploy, roll back, read the status — nothing else | run any `cipi` command as root |
| Server needs | the Cipi API installed on a domain of its own | port 22 open to GitHub's runners |
| Waits for the result | yes (polls the deploy job) | yes |

### 2a. Set it up with the API

On the server, once. The API is a separate app on its own domain: point `api.example.com` at the server first.

```bash
sudo cipi api api.example.com
```

Create a token that can only deploy:

```bash
sudo cipi api token create --name=github-blog --abilities=deploy-manage --expires=2027-12-31
```

The token is shown once. In GitHub, open the repository → **Settings → Secrets and variables → Actions**:

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `CIPI_API_URL` | `https://api.example.com` |
| Secret | `CIPI_API_TOKEN` | the token |
| Variable | `CIPI_APP` | `blog` |
| Variable | `HEALTH_URL` | `https://blog.example.com/api/up` |

If the API is limited by IP (`sudo cipi api ip-whitelist`), remember that GitHub's hosted runners change address at every run.

### 2b. Or set it up with SSH

On your computer, make a key used only by CI and authorize it on the server:

```bash
ssh-keygen -t ed25519 -C "github-blog" -f ./ci_deploy -N ""
ssh cipi@your-server "sudo cipi ssh add '$(cat ./ci_deploy.pub)'"
ssh-keyscan -t ed25519 your-server        # → SERVER_KNOWN_HOSTS
```

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `SERVER_HOST` | the server's IP or hostname |
| Secret | `SERVER_SSH_KEY` | the whole content of `./ci_deploy` |
| Secret | `SERVER_KNOWN_HOSTS` | the `ssh-keyscan` line (check its fingerprint against the server's) |
| Variable | `CIPI_DEPLOY_VIA` | `ssh` |
| Variable | `CIPI_APP` | `blog` |
| Variable | `HEALTH_URL` | `https://blog.example.com/api/up` |

Then delete `./ci_deploy` and `./ci_deploy.pub` from your computer.

### 3. Optional settings

| Variable | Default | Meaning |
| --- | --- | --- |
| `CIPI_DEPLOY_VIA` | `api` | `api` or `ssh` |
| `CIPI_DEPLOY_TIMEOUT` | `30` | Minutes to wait for the deploy over the API. |

The job runs in the GitHub **environment** `production`: under **Settings → Environments → production** you can require a reviewer before each deploy, or keep the secrets there instead of at repository level.

### 4. One trigger per app

Cipi also deploys on `git push` through its own webhook. With the pipeline in charge, turn that off, or every push deploys twice (and the second deploy hits the lock):

```bash
sudo cipi app webhook auto blog off
```

If you turn on `rollback_on_unhealthy` in `cipi.yml`, Cipi rolls back an unhealthy release by itself: the pipeline then turns red without a second rollback being needed.

### 5. Try it

Push a commit to `main` and open the **Actions** tab: *Next.js* run first, then *Deploy with Cipi*. On the server:

```bash
sudo cipi deploy blog --status     # running, queued or idle
sudo cipi deploy blog --audit      # who deployed what, from where
```

If you'd rather deploy on every push **without** tests, skip this section: the Cipi webhook does it ([auto-deploy](https://cipi.sh/docs/auto-deploy)).

---

## Everyday operations

```bash
sudo cipi node status blog            # mode, commands, the two slots
sudo cipi node restart blog           # zero-downtime restart (after editing the .env)
sudo cipi node logs blog --lines=100  # what Next.js wrote
sudo cipi app env blog                # edit ~/shared/.env
sudo cipi deploy blog --rollback      # back to the previous release
sudo cipi app deploy-config blog      # keep releases, timeouts, snapshot before deploy
sudo cipi app logs blog --type=deploy
```

As the app's user (`sudo su - blog`), the live release is in `~/current`: `cd ~/current && npm run db:seed -- --fake=100`.

## Where things are

```text
app/
├── layout.tsx                 # header, footer, fonts
├── page.tsx                   # home: published posts, 9 per page (streamed)
├── posts/[slug]/page.tsx      # a post (drafts and unknown slugs → not found)
├── not-found.tsx
└── api/up/route.ts            # health route for Cipi's blue/green switch
components/                    # header, footer, post card, pagination, shadcn/ui
lib/db.ts                      # MariaDB pool and queries (server only)
lib/stack.ts                   # what the footer says about the runtime
scripts/migrate.mjs            # creates the posts table
scripts/seed.mjs               # demo posts + fake news with Faker
data/posts.json                # the demo posts, the same in every edition
cipi.yml                       # server settings
.github/workflows/deploy.yml   # CI/CD
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The deploy stops at `node:build`: `DATABASE_URL is not set` | Step 3: `sudo cipi app env blog --set=DATABASE_URL=…`, then deploy again |
| The release never goes live | `/api/up` must answer within 60 s: `sudo cipi node logs blog` shows why it does not (often the database URL or password) |
| `ER_ACCESS_DENIED_ERROR` | The password in `DATABASE_URL` is not the one of the summary: `sudo cipi db password blog` sets a new one |
| The home page says *No posts yet* | Run the seeder (step 6) |
| A missing post answers `200` with a *Not Found* page | Expected with Cache Components: the shell is sent before the post is looked up, so Next.js streams the not-found page with a `noindex` tag |
| The CI deploy job is skipped | The variable `CIPI_APP` is missing, or the push is not on `main` |
| CI: `401` from the API | The token expired or lacks `deploy-manage`: `sudo cipi api token list` |

More: [Node apps on Cipi](https://cipi.sh/docs/node-apps) · [cipi.yml](https://cipi.sh/docs/yml) · [CI pipelines](https://cipi.sh/docs/ci-pipelines).

## License

MIT. Bootstrapped with `create-next-app`. [Cipi](https://cipi.sh) is free and open source under the MIT license — made in Italy by [Andrea Pollastri](https://web.ap.it).
