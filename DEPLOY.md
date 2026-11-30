# Deploying nenodoc-website to EC2

Shape of the system:

```
GitHub Actions                                EC2 (Ubuntu, user: ubuntu)
──────────────                                ─────────────────────────────
ci.yml       (PRs + main)                     Nginx :443 ──► 127.0.0.1:3001
deploy.yml   (manual)                         PM2 app: nenodoc-website
  │                                             │
  │   bun run build (NITRO_PRESET=node-server)  │   runs:
  │        .output/                             │   node .output/server/index.mjs
  │                                             │   (in /home/ubuntu/nenodoc-website/current/)
  │
  └── rsync .output/ + pm2.config.cjs ─► releases/<ts>/
      ssh inline script  └── swap `current`, source .env, pm2 reload, health check, prune
```

Server layout, for reference:

```
/home/ubuntu/nenodoc-website/
├── .env                          ← persistent secrets, chmod 600, ubuntu:ubuntu
├── current  → releases/<ts>/     ← symlink, atomic swap
└── releases/
    └── <ts>/
        ├── .output/              ← rsync'd from CI
        └── pm2.config.cjs        ← rsync'd from CI
```

`.env`, `current/` and `releases/` are never deleted by a deploy. Only the
contents of a specific `releases/<ts>/` are touched, and `--delete` on rsync
only affects that single release directory.

---

## Part A — one-time setup on your **laptop**

### A1. Generate a deploy-only SSH keypair

```bash
ssh-keygen -t ed25519 -f ~/.ssh/nenodoc-deploy -N "" -C "github-actions@nenodoc-website"
```

Two files appear:

- `~/.ssh/nenodoc-deploy` (private) — goes into GitHub as `EC2_SSH_KEY`
- `~/.ssh/nenodoc-deploy.pub` (public) — goes onto EC2 next

### A2. Install the public half onto EC2

```bash
ssh-copy-id -i ~/.ssh/nenodoc-deploy.pub ubuntu@<ec2-host>
# fallback if ssh-copy-id isn't available:
#   cat ~/.ssh/nenodoc-deploy.pub | ssh ubuntu@<ec2-host> 'cat >> ~/.ssh/authorized_keys'
```

### A3. Grab the EC2 host keys for `EC2_SSH_KNOWN_HOSTS`

```bash
ssh-keyscan -t ed25519,rsa,ecdsa <ec2-host> 2>/dev/null
```

Paste the output into the `EC2_SSH_KNOWN_HOSTS` GitHub secret — just the three
`<host> ssh-ed25519 …` / `<host> ssh-rsa …` / `<host> ecdsa-sha2-nistp256 …`
lines. `#`-prefixed banner lines from `ssh-keyscan` can be included or dropped;
they don't matter.

**Sanity-check the fingerprint** against what EC2 printed in the instance boot
log (EC2 console → Instance → Actions → Monitor and troubleshoot → Get system
log):

```bash
ssh-keyscan -t ed25519 <ec2-host> 2>/dev/null | ssh-keygen -lf -
```

---

## Part B — one-time setup on **EC2** (as `ubuntu`)

Nothing below needs the repo to be on the server — every file is written
inline with a `sudo tee` heredoc.

### B1. System packages + Node 22 LTS + PM2

Supabase's SDK requires native WebSocket, which only exists in Node 22+. Do
not use Node 20 here — the server builds fine on 20 but every SSR render
throws `Node.js detected but native WebSocket not found`.

```bash
sudo apt update
sudo apt install -y curl ca-certificates rsync nginx

# Node 22 via NodeSource
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # expect v22.x

# PM2, globally
sudo npm install -g pm2
pm2 -v
```

### B2. App directories

```bash
install -d -m 0755 /home/ubuntu/nenodoc-website
install -d -m 0755 /home/ubuntu/nenodoc-website/releases
```

(No `sudo` needed — your home directory is yours.)

### B3. Create `/home/ubuntu/nenodoc-website/.env`

```bash
install -m 0600 /dev/null /home/ubuntu/nenodoc-website/.env
nano /home/ubuntu/nenodoc-website/.env
```

Paste in (replacing each `xxx` with the real value — see the table below for
where each one comes from):

```dotenv
# Networking — these two are read by nitro's node-server runtime.
PORT=3001
HOST=127.0.0.1

# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
SUPABASE_SERVICE_ROLE_KEY=xxx

# Lovable API (used by /api/ask streaming + outgoing email)
LOVABLE_API_KEY=xxx

# Optional — only set these if you actually use them.
# LOVABLE_SEND_URL=
# LOVABLE_CRON_SECRET=
```

Where to get each value:

| Variable                    | Source                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| `PORT`, `HOST`              | you decide — these match the Nginx `proxy_pass` below                                        |
| `SUPABASE_URL`              | Supabase dashboard → Project Settings → API → _Project URL_                                  |
| `SUPABASE_PUBLISHABLE_KEY`  | Supabase dashboard → API keys → **anon / public** (`sb_publishable_…`)                       |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase dashboard → API keys → **service_role** (⚠ full DB access — keep it off the client) |
| `LOVABLE_API_KEY`           | Lovable project settings → API / integrations                                                |

> These aren't in your local `.env` because Lovable injects them at runtime for
> the Lovable-hosted copy of the site. Running your own EC2 means you fetch
> them from each dashboard once and paste them here.

### B4. PM2 startup on reboot

Have PM2 install itself as a systemd unit so the app comes back after an
EC2 restart. Run the command PM2 prints:

```bash
pm2 startup systemd -u ubuntu --hp /home/ubuntu
# PM2 prints: sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u ubuntu --hp /home/ubuntu
# Copy-paste that `sudo env ...` command and run it.
```

You'll `pm2 save` after the first successful deploy (see step B7).

### B5. Nginx reverse proxy

```bash
sudo tee /etc/nginx/sites-available/nenodoc-website > /dev/null <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name your.domain.com;

    client_max_body_size 2m;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;

        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host  $host;

        # /api/ask streams SSE — do not buffer or time out early.
        proxy_buffering  off;
        proxy_cache      off;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }
}
EOF
sudo sed -i 's/your\.domain\.com/YOUR_ACTUAL_DOMAIN/' /etc/nginx/sites-available/nenodoc-website
sudo ln -sf /etc/nginx/sites-available/nenodoc-website /etc/nginx/sites-enabled/nenodoc-website
sudo nginx -t
sudo systemctl reload nginx
```

### B6. TLS

Point your domain's A record at the EC2 public IP first, wait for DNS, then:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d YOUR_ACTUAL_DOMAIN
```

### B7. Add GitHub secrets, then trigger the first deploy

Settings → Secrets and variables → Actions:

| Secret                          | Value                                      |
| ------------------------------- | ------------------------------------------ |
| `EC2_HOST`                      | public DNS/IP                              |
| `EC2_USER`                      | `ubuntu`                                   |
| `EC2_SSH_KEY`                   | `cat ~/.ssh/nenodoc-deploy` on your laptop |
| `EC2_SSH_KNOWN_HOSTS`           | the three lines from step A3               |
| `VITE_SUPABASE_URL`             | same as `SUPABASE_URL`                     |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | same as `SUPABASE_PUBLISHABLE_KEY`         |
| `VITE_SUPABASE_PROJECT_ID`      | from your local `.env`                     |
| `LOVABLE_DB_MIGRATION_URL`      | Postgres session-mode URI from Supabase → Project Settings → Database → Connection string (port 5432, **not** 6543). Used by `drizzle-kit migrate` during deploy. |

Then **Actions → Deploy to EC2 → Run workflow**.

After it goes green, run this once on EC2 so PM2 remembers the process list
across reboots:

```bash
pm2 save
```

---

## Day-to-day

- **Tail logs:** `pm2 logs nenodoc-website`
- **Process status:** `pm2 status`
- **List releases on the box:** `ls -1t /home/ubuntu/nenodoc-website/releases/`
- **Manual rollback:**
  ```bash
  cd /home/ubuntu/nenodoc-website
  ln -sfn releases/<older-ts> current
  set -a; . ./.env; set +a
  pm2 startOrReload current/pm2.config.cjs --update-env
  ```
- **Restart from scratch:** `pm2 restart nenodoc-website`

## Adding more apps to the same box

Same pattern per app:

- `/home/ubuntu/<app-name>/` with its own `.env`, `releases/`, and `current/` symlink
- Its own PM2 app in a separate `pm2.config.cjs`, on a different `PORT`
- Its own `/etc/nginx/sites-available/<app-name>` on the real domain
- Its own set of GitHub secrets and workflow

The `ubuntu` user is shared. If per-app isolation ever matters, split each app
into its own system user later — nothing in this setup prevents that.
