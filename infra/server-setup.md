# Server setup

How the production server was set up, so it can be rebuilt from scratch. See ADR-13 for why we self-host.

| | |
|---|---|
| Provider | Contabo VPS, Germany |
| OS | Ubuntu 24.04 |
| IP | 77.216.196.74 |
| User | `abdurrahman` (sudo, SSH key only) |
| Apps | Yasmin (`~/apps/yasmin`), fashion recommender (`~/apps/fashion-hybrid-recommender`), edge proxy (`~/apps/edge`) |

## Layout

```
                     ┌──────────── edge Caddy (~/apps/edge) ─────────────┐
 Internet ─ 80/443 ─▶│ TLS certificates (Let's Encrypt)                  │
                     │ yasmin.nassani.me      → yasmin-dashboard:8080    │
                     │ api.yasmin.nassani.me  → yasmin-api:8000          │
                     │ selvedge.nassani.me    → recommender-web:80       │
                     └──────────────── docker network "edge" ────────────┘
```

Only the edge proxy publishes ports. Each app joins the external `edge` network with a unique alias (`yasmin-api`, `recommender-web`...). Databases and Redis stay on each app's own network.

> Compose also registers the service name (`api`, `web`, `db`) on every network a service joins. Never call another container by its bare service name across the shared network: use the unique alias.

## 1. Base system

```bash
# As root, once: create the user and copy the SSH key
adduser abdurrahman
usermod -aG sudo abdurrahman
rsync --archive --chown=abdurrahman:abdurrahman ~/.ssh /home/abdurrahman
```

SSH: key login only, no root.

```bash
sudo sed -i 's/^PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
# PasswordAuthentication no is set in /etc/ssh/sshd_config.d/
sudo sshd -t && sudo systemctl reload ssh
sudo sshd -T | grep -E "permitrootlogin|passwordauthentication"   # both "no"
```

Test a new SSH login before closing the current session.

Firewall:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443
sudo ufw enable
```

Docker publishes ports past ufw, so never publish a database port. If one is needed for debugging, bind it to `127.0.0.1`.

Security updates: `unattended-upgrades` is installed and enabled (`systemctl status unattended-upgrades`).

Docker: install from the official repository (https://docs.docker.com/engine/install/ubuntu/), then `sudo usermod -aG docker abdurrahman` and log in again.

## 2. DNS

A records at the domain registrar, all pointing at the server IP:

| Name | Type | Value |
|---|---|---|
| `yasmin` | A | 77.216.196.74 |
| `api.yasmin` | A | 77.216.196.74 |
| `selvedge` | A | 77.216.196.74 |

Check: `dig +short yasmin.nassani.me @1.1.1.1`

## 3. Shared network

```bash
docker network create edge
```

## 4. Yasmin

The repository is private. The server reads it with a read-only deploy key.

```bash
ssh-keygen -t ed25519 -f ~/.ssh/yasmin_deploy -N "" -C "yasmin-server"
cat >> ~/.ssh/config <<'EOF'
Host github-yasmin
  HostName github.com
  User git
  IdentityFile ~/.ssh/yasmin_deploy
  IdentitiesOnly yes
EOF
```

Add `~/.ssh/yasmin_deploy.pub` on GitHub: repository Settings → Deploy keys (read-only). Then:

```bash
git clone github-yasmin:nassanii/clinic-ai-agent.git ~/apps/yasmin
cd ~/apps/yasmin
```

Production `.env` (never committed, `chmod 600`):

```bash
cat > .env <<'EOF'
APP_ENV=production
LOG_LEVEL=INFO
POSTGRES_USER=yasmin
POSTGRES_PASSWORD=<openssl rand -hex 32>
POSTGRES_DB=yasmin
CORS_ORIGINS=["https://yasmin.nassani.me"]
EOF
chmod 600 .env
```

`DATABASE_URL` and `REDIS_URL` are built in `compose.prod.yaml`. `VITE_API_URL` is a build argument of the dashboard image.

Build and start (until CD pushes images to GHCR, #8):

```bash
export TAG=manual
docker build -t ghcr.io/nassanii/clinic-api:$TAG --build-arg GIT_SHA=$(git rev-parse --short HEAD) backend
docker build -t ghcr.io/nassanii/clinic-dashboard:$TAG --build-arg VITE_API_URL=https://api.yasmin.nassani.me dashboard
docker compose -f compose.prod.yaml up -d
docker compose -f compose.prod.yaml ps      # db, redis, api healthy
```

Every `compose.prod.yaml` command needs `TAG` set.

## 5. Edge proxy

```bash
mkdir -p ~/apps/edge
cp ~/apps/yasmin/infra/edge/compose.yaml ~/apps/yasmin/infra/edge/Caddyfile ~/apps/edge/
cd ~/apps/edge
echo "ACME_EMAIL=<email for certificate warnings>" > .env
chmod 600 .env
docker compose config --quiet
docker compose up -d
docker compose logs -f        # wait for "certificate obtained successfully" per domain
```

To add an app: add a block to `infra/edge/Caddyfile`, copy it to `~/apps/edge`, then `docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile`.

## 6. Fashion recommender

Its `docker-compose.yml` already joins `edge` as `recommender-web` and has no published ports. Its `.env` must not set `SITE_ADDRESS` (the default `:80` is right behind the edge proxy).

```bash
cd ~/apps/fashion-hybrid-recommender
docker compose up -d --build
```

The API loads the catalog and models for 1-3 minutes before it is healthy.

## 7. Check

```bash
curl -I https://yasmin.nassani.me                    # 200
curl https://api.yasmin.nassani.me/health/ready      # db ok, redis ok
curl https://selvedge.nassani.me/health
```

## Troubleshooting

| Symptom | Cause |
|---|---|
| `required variable TAG is missing` | `export TAG=manual` (or the deployed tag) |
| A site returns another app's responses | Bare service name resolved across `edge`: use the unique alias |
| `dependency ... is unhealthy` on the recommender | The models are still loading: wait, then `docker compose up -d web` |
| `DeadlineExceeded` during `docker build` | Docker Hub timed out: retry |
| `DNS_PROBE_FINISHED_NXDOMAIN` in the browser | Check the spelling of the domain, then `dig` |
