#!/usr/bin/env bash
# deploy.sh — builds + deploys The Abstract Atlas (SAM backend, then Angular frontend)
# Usage (from the repo root):  ./deploy.sh            -> backend + frontend
#                              ./deploy.sh backend    -> backend only
#                              ./deploy.sh frontend   -> frontend only
set -euo pipefail

# ---- Edit these to match your repo ----
BACKEND_DIR="server"        # folder that holds template.yaml
FRONTEND_DIR="baltimore-artifact-hunt"      # folder that holds angular.json
BASE_HREF="/The-Abstract-Atlas/"
# ---------------------------------------

ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET="${1:-all}"

deploy_backend() {
  echo "==> Building backend (SAM)"
  cd "$ROOT/$BACKEND_DIR"
  sam validate
  sam build
  echo "==> Deploying backend to AWS"
  # Uses the settings saved in samconfig.toml from your first `sam deploy --guided`
  sam deploy --no-confirm-changeset
  cd "$ROOT"
}

deploy_frontend() {
  echo "==> Installing frontend packages"
  cd "$ROOT/$FRONTEND_DIR"
  # npm ci   (strict clean install — switch back if things get weird)
  npm install
  echo "==> Building + publishing frontend (GitHub Pages)"
  # npx ng deploy --base-href="$BASE_HREF"
  # baseHref comes from angular.json; MSYS_NO_PATHCONV stops Git Bash rewriting "/..." paths
  MSYS_NO_PATHCONV=1 npx ng deploy
  cd "$ROOT"
}

case "$TARGET" in
  backend)  deploy_backend ;;
  frontend) deploy_frontend ;;
  all)      deploy_backend; deploy_frontend ;;
  *) echo "Unknown option: $TARGET (use backend, frontend, or nothing)"; exit 1 ;;
esac

echo "==> Done"