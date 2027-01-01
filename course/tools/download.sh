#!/bin/bash
python3 - <<'PY'
import json, os, subprocess
man=json.load(open("/workspace/rpm-course-docs/source/manifest.json"))
fail=[]
for i,m in enumerate(man,1):
    dest="/workspace/rpm-course-docs/"+m["path"]
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.exists(dest) and os.path.getsize(dest)>100000:
        # check probe
        r=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1", dest], capture_output=True, text=True)
        if r.returncode==0 and r.stdout.strip():
            continue
    ok=False
    for attempt in range(5):
        r=subprocess.run(["curl","-fsSL","--retry","3","--retry-delay","2","-o",dest+".part", m["url"]])
        if r.returncode==0 and os.path.exists(dest+".part") and os.path.getsize(dest+".part")>1000:
            os.replace(dest+".part", dest)
            ok=True
            break
    if not ok:
        fail.append(m["path"])
    print(i, "ok" if ok or os.path.exists(dest) else "fail", m["path"], flush=True)
print("FAILURES", fail, flush=True)
PY
