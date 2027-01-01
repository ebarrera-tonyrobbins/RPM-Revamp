#!/bin/bash
# Wait until all 134 transcripts exist, or both transcription workers have exited.
R=/workspace/rpm-course-docs
while true; do
  n=$(find "$R/audio-transcripts" -name "*.md" | wc -l)
  alive=0
  ps -p 782848 >/dev/null 2>&1 && alive=1
  ps -p 782849 >/dev/null 2>&1 && alive=1
  # also catch restarted workers
  if pgrep -f "scripts/transcribe.py" >/dev/null 2>&1; then alive=1; fi
  if [ "$n" -ge 134 ]; then
    echo "COMPLETE transcripts=$n alive=$alive $(date '+%F %T %Z')"
    exit 0
  fi
  if [ "$alive" -eq 0 ]; then
    echo "WORKERS_STOPPED transcripts=$n $(date '+%F %T %Z')"
    exit 2
  fi
  sleep 60
done
