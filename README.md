# Quietline Messenger

A Matrix-based encrypted messaging client. The browser application uses
`matrix-js-sdk` with Rust-backed end-to-end encryption. The repository also
contains a local Synapse/PostgreSQL development stack.

Quietline Messenger is a Vectolith product and independently deployable and owns its own client, Matrix homeserver configuration, user/device identity, encryption state, data and release lifecycle. It has no runtime dependency on Cipher or another Vectolith product. The included Synapse/PostgreSQL stack is local development infrastructure only; no managed public homeserver or production release is claimed.

## Requirements

- Node.js 22 or newer
- npm
- Docker Engine with the Docker Compose plugin
- A Matrix homeserver. The local Synapse stack below is for development only.

## Configure the local development environment

Copy the environment template and generate a unique local database password:

```sh
cp .env.example .env
openssl rand -hex 32
```

Put the generated value in `SYNAPSE_POSTGRES_PASSWORD` in `.env`. Do not
commit `.env`, Synapse configuration, signing keys, or the `data/` directory.

Generate the local Synapse configuration:

```sh
mkdir -p data
docker run --rm \
  -v "$(pwd)/data:/data" \
  -e SYNAPSE_SERVER_NAME=quietline.local \
  -e SYNAPSE_REPORT_STATS=no \
  matrixdotorg/synapse:latest generate
```

Edit `data/homeserver.yaml` and configure PostgreSQL using the same password
from `.env`:

```yaml
database:
  name: psycopg2
  args:
    user: synapse
    password: "PASTE_THE_LOCAL_PASSWORD_FROM_DOT_ENV"
    database: synapse
    host: postgres
    port: 5432
    cp_min: 5
    cp_max: 10
```

Start the local homeserver:

```sh
docker compose up -d
```

The local client-server API is bound to loopback at
`http://localhost:8008`. Create two test users:

```sh
docker compose exec synapse register_new_matrix_user \
  -c /data/homeserver.yaml http://localhost:8008
```

## Run the application

Set `VITE_HOMESERVER_URL=http://localhost:8008` in `.env` for local
development, then:

```sh
npm install
npm run dev
```

Verify encrypted messaging with two independent test accounts and a trusted
Matrix client such as Element. Confirm that encryption is enabled and that
both devices can decrypt messages before relying on this client.

Build and type-check:

```sh
npm run build
```

## Production requirements

- Set `VITE_HOMESERVER_URL` to the real, publicly reachable HTTPS homeserver
  origin. The browser client intentionally rejects non-HTTPS endpoints outside
  local development.
- Use a stable Matrix server name before creating accounts; changing it later
  requires a migration.
- Put Synapse behind TLS, configure rate limits and registration policy, and
  decide federation policy deliberately.
- Use a production PostgreSQL password and secret-management system. Do not
  reuse local development credentials.
- Configure backups, restore tests, monitoring, abuse controls, and incident
  response before accepting public users.
- The local Compose file is not a production deployment manifest.
- This repository has no managed public Matrix homeserver. A real homeserver
  and its operational ownership must be provisioned before public launch.

## Security

See [PUBLIC_PRODUCT_STANDARD.md](PUBLIC_PRODUCT_STANDARD.md) and
[SECURITY.md](SECURITY.md). Never send a recovery phrase, password, or access
token to support.
