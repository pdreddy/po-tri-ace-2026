#!/usr/bin/env bash
# Deploys TriAce to Cloud Run. Safe to run again for updates.
set -euo pipefail
cd "$(dirname "$0")/.."
PROJECT="${PROJECT:-$(node -p 'require("./firebase.config.json").projectId')}"
REGION="${REGION:-us-central1}"
SERVICE=triace
SECRET=triace-access-codes
ACCOUNT="triace-run@$PROJECT.iam.gserviceaccount.com"
g() { gcloud --project "$PROJECT" --quiet "$@"; }

echo "Deploying $SERVICE to $PROJECT ($REGION) as a public website."
if [ "${1:-}" != "--yes" ]; then
  read -r -p "Continue? [y/N] " answer
  [ "$answer" = y ] || exit 1
fi

g services enable run.googleapis.com cloudbuild.googleapis.com \
  artifactregistry.googleapis.com secretmanager.googleapis.com

if ! g iam service-accounts describe "$ACCOUNT" >/dev/null 2>&1; then
  g iam service-accounts create triace-run --display-name "TriAce Cloud Run"
  sleep 10 # New accounts take a moment to become visible to IAM.
fi
# Lets the server read and write Realtime Database.
g projects add-iam-policy-binding "$PROJECT" --condition=None \
  --member "serviceAccount:$ACCOUNT" --role roles/firebasedatabase.admin >/dev/null
# Lets Cloud Build build and deploy from source.
NUMBER="$(g projects describe "$PROJECT" --format='value(projectNumber)')"
g projects add-iam-policy-binding "$PROJECT" --condition=None \
  --member "serviceAccount:$NUMBER-compute@developer.gserviceaccount.com" \
  --role roles/run.builder >/dev/null

# Existing codes are kept, so captains do not need new ones after an update.
if ! g secrets describe "$SECRET" >/dev/null 2>&1; then
  g secrets create "$SECRET" --replication-policy=automatic
fi
if [ -z "$(g secrets versions list "$SECRET" --filter=state=ENABLED --format='value(name)')" ]; then
  node scripts/access-codes.js | g secrets versions add "$SECRET" --data-file=-
fi
g secrets add-iam-policy-binding "$SECRET" \
  --member "serviceAccount:$ACCOUNT" --role roles/secretmanager.secretAccessor >/dev/null

# One instance keeps the shared cache and the password limit consistent.
g run deploy "$SERVICE" --source . --region "$REGION" \
  --service-account "$ACCOUNT" --allow-unauthenticated --max-instances 1 \
  --set-secrets "TRIACE_ACCESS_CODES=$SECRET:latest"

echo
echo "View the team and admin codes with:"
echo "gcloud secrets versions access latest --secret $SECRET --project $PROJECT"
