import json,os,re,subprocess,datetime,collections
R="/workspace/rpm-course-docs/"
man=json.load(open(R+"source/manifest.json"))
rd=json.load(open(R+"source/reading_index.json"))
def fmt(s):
    s=int(round(s)); h,r=divmod(s,3600); mi,se=divmod(r,60)
    return f"{h}:{mi:02d}:{se:02d}" if h else f"{mi}:{se:02d}"
def tpath(x):
    return "audio-transcripts/"+x["course_folder"]+"/session-%02d/"%x["session_index"]+os.path.basename(x["path"])[:-4]+".md"
def dur(x):
    p=R+x["path"]
    if os.path.exists(p):
        r=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",p],capture_output=True,text=True)
        try: return float(r.stdout.strip())
        except: pass
    return None
def words(p):
    t=open(R+p).read().split("\n---\n",1)[-1]; return len(t.split())
courses=collections.OrderedDict()
for x in man: courses.setdefault((x["course_folder"],x["course"]),[]).append(x)
L=[]
L.append("# INDEX — Audio Courses and Reading Material\n")
L.append("_Tracker for the three RPM audio courses and their reading material. Generated %s (America/Santo_Domingo). See [README.md](README.md) for the structure._\n"%datetime.datetime.now().strftime("%Y-%m-%d %H:%M"))
ntr=sum(os.path.exists(R+tpath(x)) for x in man)
tot=0;done=0
rows={}
for x in man:
    d=dur(x); rows[x["path"]]=d
    tot+= d or 0
    if os.path.exists(R+tpath(x)): done+=d or 0
L.append("## Status summary\n")
L.append("| Item | Count | Status |\n|---|---|---|")
L.append("| Audio tracks transcribed | %d / %d | %s of %s audio transcribed |"%(ntr,len(man),fmt(done),fmt(tot)))
L.append("| Reading documents | %d | documented (all pages of all 4 PDFs) |"%len(rd))
L.append("| Mini-course Part 2 video (42 min) | — | excluded by request |\n")
L.append("Status legend: **transcribed** = transcript file exists; **pending** = not yet transcribed; **documented** = reading source converted to a document.\n")
L.append("## Audio courses\n")
for (cf,cn),xs in courses.items():
    cd=sum(rows[x["path"]] or 0 for x in xs); n=sum(os.path.exists(R+tpath(x)) for x in xs)
    L.append("### %s — %s\n"%(cn.replace("®",""),"%d tracks, %s total, %d transcribed"%(len(xs),fmt(cd),n)))
    L.append("Transcripts folder: `audio-transcripts/%s/`\n"%cf)
    sessions=collections.OrderedDict()
    for x in xs: sessions.setdefault(x["session_index"],[]).append(x)
    for si,ts in sessions.items():
        L.append("#### %s\n"%ts[0]["session"])
        L.append("| # | Track | Duration | Status | Transcript |\n|---|---|---|---|---|")
        for x in ts:
            p=tpath(x); ex=os.path.exists(R+p); d=rows[x["path"]]
            L.append("| %02d | %s | %s | %s | %s |"%(x["track_number"],x["track"].replace("|","/"),fmt(d) if d else "?", "transcribed" if ex else "pending", "[%s](%s)"%(os.path.basename(p),p.replace(" ","%20")) if ex else "—"))
        L.append("")
    if cf.startswith("02"):
        L.append("_Part 2 video, “3 Steps to Take Control of Your Life” (42:28): excluded by request; not transcribed._\n")
L.append("## Reading material\n")
L.append("Source PDFs (copies) are in `source/pdf/`. Page images for form/table/diagram pages are in `reading/figures/`.\n")
by=collections.OrderedDict()
for r in rd: by.setdefault((r["course"],r["source"]),[]).append(r)
for (c,s),rs in by.items():
    L.append("### %s — %s\n"%(c,s))
    L.append("| Document | PDF pages | Status | Path |\n|---|---|---|---|")
    for r in rs:
        L.append("| %s | %s | documented | [%s](%s) |"%(r["title"].replace("|","/"),r["pages"],r["path"].replace("reading/",""),r["path"].replace(" ","%20")))
    L.append("")
open(R+"INDEX.md","w").write("\n".join(L)+"\n")
print(ntr,"/",len(man),"transcribed")
