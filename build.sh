#!/bin/bash
# Packages src/ into an installable workflow file.
set -e
cd "$(dirname "$0")"
rm -f "Stupid Questions.alfredworkflow"
(cd src && zip -qr -X "../Stupid Questions.alfredworkflow" . -x '*.DS_Store')
echo "Built Stupid Questions.alfredworkflow"
