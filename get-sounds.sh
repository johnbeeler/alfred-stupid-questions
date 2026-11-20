#!/bin/bash
# Downloads the classic AIM and ICQ message sounds for the Stupid Questions
# Alfred workflow, straight into the workflow's sounds folder on this Mac.
#
# The sounds are not part of this project and are not hosted here. They come
# from https://github.com/Xylemon/AIM-and-ICQ-Sounds-for-Pidgin and belong to
# their original owners. They are for your own personal use.
#
# Sounds you have already put in place are kept, not replaced.
#
# Usage: ./get-sounds.sh

set -u

# Pinned to one known version of the source project
SOURCE="https://raw.githubusercontent.com/Xylemon/AIM-and-ICQ-Sounds-for-Pidgin/356e0053fe9fbbf72b9086e021c9a2fada2bb205"

# SOUNDS_DIR can be set to install somewhere else (used for testing)
SOUNDS="${SOUNDS_DIR:-$HOME/Library/Application Support/Alfred/Workflow Data/com.stupidqs.alfredworkflow/sounds}"

failed=0

# fetch <theme> <send|receive> <path in the source project>
fetch() {
  local theme="$1" event="$2" path="$3"
  local folder="$SOUNDS/$theme"
  local existing

  mkdir -p "$folder"

  # Any existing send.* or receive.* for this theme wins
  existing="$(find "$folder" -maxdepth 1 -type f -name "$event.*" | head -n 1)"
  if [ -n "$existing" ]; then
    echo "kept     $theme/$(basename "$existing") (already there)"
    return
  fi

  if curl --fail --silent --show-error --location --max-time 30 --output "$folder/$event.wav.part" "$SOURCE/$path"; then
    mv "$folder/$event.wav.part" "$folder/$event.wav"
    echo "added    $theme/$event.wav"
  else
    rm -f "$folder/$event.wav.part"
    echo "FAILED   $theme/$event.wav"
    failed=1
  fi
}

fetch aim send    "AIM/purple/sound/send_im.wav"
fetch aim receive "AIM/purple/sound/im_recv.wav"
fetch icq send    "ICQ/purple/sound/send_im.wav"
fetch icq receive "ICQ/purple/sound/im_recv.wav"

echo
if [ "$failed" -eq 0 ]; then
  echo "Done. Sounds are in: $SOUNDS"
  echo "Switch to the AIM or ICQ theme (Cmd-T) and ask a question to hear them."
else
  echo "Some downloads failed. Check your connection and run this again."
  exit 1
fi
