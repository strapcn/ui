#!/bin/sh
set -eu

case "${STRAPCN_BUILD_CHANNEL:-release}" in
  release) warm=yes ;;
  nightly)
    # Never inherit the production target when the nightly zone is missing.
    if [ -z "${BUNNY_NIGHTLY_PULL_ZONE_ID:-}" ] || [ "$BUNNY_NIGHTLY_PULL_ZONE_ID" = "${BUNNY_PULL_ZONE_ID:-}" ]; then
      printf '%s\n' 'Set BUNNY_NIGHTLY_PULL_ZONE_ID to a dedicated nightly pull zone.' >&2
      exit 2
    fi
    BUNNY_PULL_ZONE_ID=$BUNNY_NIGHTLY_PULL_ZONE_ID
    warm=no
    ;;
  *)
    printf '%s\n' 'STRAPCN_BUILD_CHANNEL must be release or nightly.' >&2
    exit 2
    ;;
esac

case "${BUNNY_PULL_ZONE_ID:-}" in
  ''|0*|*[!0-9]*)
    printf '%s\n' 'Set a numeric Bunny pull zone ID for the selected build channel.' >&2
    exit 2
    ;;
esac

key_file=/run/secrets/bunny_purge_api_key
if [ ! -s "$key_file" ]; then
  printf '%s\n' 'Set BUNNY_PURGE_API_KEY in the deployment environment.' >&2
  exit 2
fi

api_key=$(cat "$key_file")
case "$api_key" in
  ''|*[[:cntrl:]]*)
    printf '%s\n' 'BUNNY_PURGE_API_KEY must contain a single nonempty line.' >&2
    exit 2
    ;;
esac

# Send the credential through stdin so it is absent from curl's command arguments.
if ! status=$(
  printf 'AccessKey: %s\n' "$api_key" |
    curl --fail --silent --show-error \
      --connect-timeout 5 --max-time 15 \
      --retry 3 --retry-connrefused --retry-max-time 45 \
      --request POST --header @- --output /dev/null --write-out '%{http_code}' \
      "https://api.bunny.net/pullzone/$BUNNY_PULL_ZONE_ID/purgeCache"
); then
  printf 'Bunny cache purge failed for pull zone %s.\n' "$BUNNY_PULL_ZONE_ID" >&2
  exit 1
fi

case "$status" in
  2??) printf 'Bunny accepted the cache purge for pull zone %s (HTTP %s).\n' "$BUNNY_PULL_ZONE_ID" "$status" ;;
  *) printf 'Bunny cache purge returned HTTP %s.\n' "$status" >&2; exit 1 ;;
esac

if [ "$warm" = no ]; then
  printf '%s\n' 'Nightly purge complete. Skipping cache warmup.'
  exit 0
fi

# Read the new build's URLs directly from Nginx so the CDN cannot provide an old list.
manifest=$(curl --fail --silent --show-error --connect-timeout 5 --max-time 15 \
  http://strapcn:8080/bunny-cache-warmup.txt)
public_origin=$(printf '%s\n' "$manifest" | head -n 1)
if ! printf '%s\n' "$public_origin" | grep -Eq '^https://[[:alnum:]][[:alnum:].-]*(:[0-9]+)?$'; then
  printf '%s\n' 'The Bunny warmup list requires an HTTPS origin.' >&2
  exit 1
fi

if ! requests=$(printf '%s\n' "$manifest" | awk -v origin="$public_origin" '
  NR == 1 { next }
  /^\/[[:alnum:]_.%~\/-]*$/ && !/^\/\// {
    printf "url = \"%s%s\"\noutput = \"/dev/null\"\n", origin, $0
    count++
    next
  }
  { invalid = 1 }
  END { if (invalid || !count) exit 1 }
'); then
  printf '%s\n' 'The Bunny warmup list contains missing or invalid paths.' >&2
  exit 1
fi

expected=$(printf '%s\n' "$manifest" | awk 'END { print NR - 1 }')
homepage=$(curl --fail --silent --show-error --compressed --proto '=https' \
  --connect-timeout 5 --max-time 15 --retry 2 --retry-max-time 20 \
  --output /dev/null --write-out '%{http_code}|%header{cdn-pullzone}' "$public_origin/")
if [ "$homepage" != "200|$BUNNY_PULL_ZONE_ID" ]; then
  printf 'The warmup hostname %s is not serving pull zone %s.\n' "$public_origin" "$BUNNY_PULL_ZONE_ID" >&2
  exit 1
fi

printf 'Warming %s public URLs on Bunny.\n' "$expected"
if ! results=$(
  printf '%s\n' "$requests" |
    curl --silent --show-error --fail --compressed --proto '=https' \
      --parallel --parallel-max 4 --retry 2 --retry-max-time 25 \
      --connect-timeout 5 --max-time 20 \
      --write-out '%{http_code}|%header{cdn-pullzone}|%header{cdn-cache}|%{url_effective}\n' --config -
); then
  printf '%s\n' 'A Bunny warmup request failed.' >&2
  exit 1
fi

printf '%s\n' "$results" | awk -F '|' -v zone="$BUNNY_PULL_ZONE_ID" -v expected="$expected" '
  $1 != 200 || $2 != zone || $3 !~ /^(HIT|MISS|EXPIRED|REVALIDATED)$/ {
    if (++failed <= 5) printf "Bunny warmup could not cache %s (HTTP %s, cache %s).\n", $4, $1, $3
  }
  END {
    if (failed || NR != expected) {
      printf "Bunny warmup completed %d of %d URLs.\n", NR - failed, expected
      exit 1
    }
    printf "Bunny warmup completed for %d URLs.\n", NR
  }
'
