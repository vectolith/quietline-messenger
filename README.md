# Phase 0: Local Matrix homeserver

Goal: prove real end-to-end encryption works on infrastructure you control,
using an existing, already-trusted client (Element) — before writing a
single line of your own app UI. Do not skip this step.

Quietline is a standalone messaging product initiative. It owns its own client, Matrix homeserver configuration, user/device identity, encryption state, data and release lifecycle. It does not depend on Cipher or another Vectolith product. This repository currently documents Phase 0 validation; it does not yet claim a completed custom client or production-ready E2EE service.

## 1. Generate the homeserver config (one-time)

```bash
mkdir -p data
docker run -it --rm \
  -v "$(pwd)/data:/data" \
  -e SYNAPSE_SERVER_NAME=quietline.local \
  -e SYNAPSE_REPORT_STATS=no \
  matrixdotorg/synapse:latest generate
```

This writes `data/homeserver.yaml` and signing keys. Open
`data/homeserver.yaml` and confirm the `database:` block points at Postgres
(the generated default uses sqlite — for anything beyond a first local test,
switch it to:

```yaml
database:
  name: psycopg2
  args:
    user: synapse
    password: synapse_dev_password_change_me
    database: synapse
    host: postgres
    port: 5432
    cp_min: 5
    cp_max: 10
```

## 2. Start it

```bash
docker compose up -d
```

Your homeserver's client-server API is now at `http://localhost:8008`.

## 3. Create two test accounts

```bash
docker compose exec synapse register_new_matrix_user \
  -c /data/homeserver.yaml http://localhost:8008
```

Run it twice — once per test user (e.g. `alice` and `bob`).

## 4. Verify E2EE actually works before building anything

1. Go to https://app.element.io (or self-host Element web — optional for now).
2. Under "Sign in" → "Edit" → set the homeserver to `http://localhost:8008`.
3. Sign in as `alice` in one browser, `bob` in another (or a private window).
4. Start a direct message, confirm it says "Encryption enabled," and message
   back and forth.
5. In each client's room settings, verify the encryption details — device
   ID, session verification — actually show up correctly.

If this works, your server is solid and any encryption bugs later are in
*your* client code, not the protocol or server. If you skip this step and
something breaks later, you won't know which layer is at fault.

## Before this goes anywhere near real users

- Set a real `server_name` (your actual domain, not `quietline.local`) —
  **this cannot be changed later without a full data migration**, so decide
  it deliberately.
- Decide on federation: `federation_domain_whitelist` or disabling federation
  entirely if you want a closed, branded network rather than interop with
  the public Matrix ecosystem.
- Put Synapse behind TLS (a reverse proxy like Caddy or nginx is the usual
  approach) — the client-server API must not be served over plain HTTP in
  production.
- Review `homeserver.yaml`'s rate limiting and registration settings
  (open registration is rarely what you want for a product).
