#!/usr/bin/env bash
set -euo pipefail
umask 077
archive=${1:?provide the MinIO tar.gz}
dest=${2:?provide a new output directory}
mkdir -p "$(dirname "$dest")"
[[ ! -e $dest ]] || { echo 'Output already exists' >&2; exit 1; }
work=$(mktemp -d "$(dirname "$dest")/restore.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
mkdir "$work/data" "$work/out"
tar --no-same-owner --no-same-permissions -xzf "$archive" -C "$work/data" ./narval
# The backup is a raw MinIO volume, not a directory of original images.
docker run --rm --network none --user "$(id -u):$(id -g)" \
  -e HOME=/tmp -v "$(realpath "$work"):/restore" --entrypoint sh \
  minio/minio:RELEASE.2025-02-28T09-55-16Z -ec '
    minio server /restore/data --address 127.0.0.1:9000 --quiet &
    pid=$!
    trap "kill $pid" EXIT
    mc alias set source http://127.0.0.1:9000 minioadmin minioadmin --api S3v4
    mc ready source
    mc mirror --quiet source/narval /restore/out
  '
mv "$work/out" "$dest"
