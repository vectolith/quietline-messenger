# Getting this into GitHub from your phone

## 1. Create the repo
- GitHub app or github.com in Safari → **+** → **New repository**
- Name it (e.g. `quietline-messenger`), keep it **private** (it'll later
  contain homeserver config, and you don't want your real domain/setup
  details public before this is ready)
- Don't initialize with a README — you already have one

## 2. Get the code in

Easiest from a phone: GitHub's web uploader.
- Unzip `quietline-messenger.zip` (Files app can do this — tap it, "Extract")
- On your new repo's page → **Add file** → **Upload files**
- Drag/select everything *inside* the `quietline-messenger` folder (not the
  folder itself) so the repo root matches this structure:
  ```
  README.md
  .gitignore
  homeserver/
  web/
  ```
- Commit directly to `main`

If the uploader balks at nested folders on mobile Safari, switch to the
GitHub app, which handles multi-file/folder uploads more reliably.

## 3. Open it in Codespaces
- On the repo page → green **Code** button → **Codespaces** tab →
  **Create codespace on main**
- This spins up a full VS Code + Linux terminal in your browser tab —
  runs in the cloud, so your phone is just a remote control

## 4. Run it
In the Codespaces terminal:
```bash
cd homeserver
mkdir -p data
docker run -it --rm -v "$(pwd)/data:/data" \
  -e SYNAPSE_SERVER_NAME=quietline.local -e SYNAPSE_REPORT_STATS=no \
  matrixdotorg/synapse:latest generate
docker compose up -d
```
Then follow the rest of `homeserver/README.md` to create test accounts
and verify encryption with Element, exactly as if you were at your laptop.

For the web client:
```bash
cd ../web
npm install
npm run dev -- --host
```
Codespaces will pop up a "port forwarded" notification — tap it to open
the running app in Safari.

## One thing to check once you're back at your laptop
Codespaces free tier has monthly hour limits and will pause an idle
codespace — fine for poking around from your phone, but you'll want your
laptop for any serious work session so you're not burning your quota on
long-running dev servers.
