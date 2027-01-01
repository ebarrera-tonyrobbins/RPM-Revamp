import sys;sys.path.insert(0,"/workspace/rpm-course-docs/scripts")
from build_reading import *
import json
DAYS=["Creating an Extraordinary Life: The Power of Focus","Time Targets: The Secret to Fulfillment","Creating Your Life Plan","The Power of Vision","How to Get What You Really Want: The Power of Chunking","The 5 Master Steps of RPM™ Planning","Projects: Turning Dreams into Reality","How to Get Started: The Weekly Planning Process","The Power of Effective Decision Making","The Ultimate Victory: Celebrating Your Life"]
index=[]  # (course, doc title, path, pages, source)
def emit(cfg,pages,lay,folder,fname,title,meta,rng,course,src):
    d=OUT+folder+"/"
    blocks=[page_block(cfg,pages,lay,n,d) for n in range(rng[0],rng[1]+1)]
    p=d+fname
    write_doc(p,title,meta,blocks)
    index.append(dict(course=course,title=title,path=os.path.relpath(p,R),pages="%d–%d"%rng,source=src))
# ---------- TOYL workbook
name="toyl-workbook"
cfg=dict(name=name,body=15,
 skip=lambda l,p:l['top']<100 or l['top']>1000,
 hmap=lambda l,b: 2 if (l['size']>=19 and len(l['txt'])<140 and l['size']<30) else 0,
 lskip=[r'TIME OF YOUR LIFE®?$'])
pages=parse(SRC+name+".xml");lay=layout_pages(name)
SRCN="Time of Your Life® Digital Workbook (156 pp.), tony robbins / Robbins Research International"
src="Time of Your Life Digital Workbook (156 pages)"
f="time-of-your-life/workbook"
meta=lambda a,b:"**Source:** %s — pages %d–%d\n**Course:** Time of Your Life®"%(src,a,b)
emit(cfg,pages,lay,f,"00-front-matter.md","Workbook Front Matter: Welcome Letter, Program Overview, Table of Contents",meta(1,4),(1,4),"Time of Your Life",src)
rngs=[(5,14),(15,26),(27,46),(47,58),(59,66),(67,82),(83,108),(109,130),(131,144),(145,150)]
for i,r in enumerate(rngs,1):
    emit(cfg,pages,lay,f,"day-%02d-%s.md"%(i,slug(DAYS[i-1])),"Day %d – %s"%(i,DAYS[i-1]),meta(*r),r,"Time of Your Life",src)
emit(cfg,pages,lay,f,"11-audio-program-track-list.md","Audio Program Tracks (track titles by day, as listed in the workbook) and Notes",meta(151,156),(151,156),"Time of Your Life",src)
# ---------- Summary cards
name="toyl-summary-cards"
cfg=dict(name=name,body=18,thr=0.45,
 skip=lambda l,p:l['top']>500 or l['txt'] in ('®',),
 hmap=lambda l,b: 0 if l['size']>=40 else (2 if l['size']>=24 else (3 if l['size']>=19 else 0)))
pages=parse(SRC+name+".xml");lay=layout_pages(name)
src="Time of Your Life Summary Cards (42 pages)"
f="time-of-your-life/summary-cards"
meta=lambda a,b:"**Source:** %s — pages %d–%d\n**Course:** Time of Your Life®"%(src,a,b)
emit(cfg,pages,lay,f,"00-front-matter.md","Summary Cards: Welcome Letter and Opening Card",meta(1,2),(1,2),"Time of Your Life",src)
crng=[(3,8),(9,12),(13,16),(17,19),(20,23),(24,27),(28,31),(32,34),(35,39),(40,42)]
for i,r in enumerate(crng,1):
    emit(cfg,pages,lay,f,"day-%02d-%s.md"%(i,slug(DAYS[i-1])),"Summary Cards – Day %d: %s"%(i,DAYS[i-1]),meta(*r),r,"Time of Your Life",src)
# ---------- Mini course
name="mini-workbook"
cfg=dict(name=name,body=15,thr=0.45,
 skip=lambda l,p:l['size']==39 or l['txt'].startswith('©') or (l['top']>1100 and re.match(r'^(www\.|\d+$)',l['txt'])),
 hmap=lambda l,b: 1 if l['size']>=60 else (2 if l['size']>=27 else (3 if l['size']>=20 else 0)),
 lskip=[r'TIME OF YOUR LIFE: MINI COURSE.*'])
pages=parse(SRC+name+".xml");lay=layout_pages(name)
src="Time of Your Life Mini-Course Digital Workbook (12 pages)"
f="time-of-your-life-mini-course/workbook"
meta=lambda a,b:"**Source:** %s — pages %d–%d\n**Course:** Time of Your Life Mini-Course"%(src,a,b)
emit(cfg,pages,lay,f,"00-cover.md","Mini-Course Workbook: Cover",meta(1,1),(1,1),"Time of Your Life Mini-Course",src)
emit(cfg,pages,lay,f,"part-1-audio.md","Mini-Course Part 1 (audio): Focus Equals Power; The 3 Questions of RPM; The Power of RPM Planning; Your Assignment",meta(2,5),(2,5),"Time of Your Life Mini-Course",src)
emit(cfg,pages,lay,f,"part-2-video.md","Mini-Course Part 2 (video): What Is Time?; Chunking; Step 1 Capture; Step 2 Create Your RPM Plan",meta(6,10),(6,10),"Time of Your Life Mini-Course",src)
emit(cfg,pages,lay,f,"recap-and-back-cover.md","Mini-Course Recap and Back Matter",meta(11,12),(11,12),"Time of Your Life Mini-Course",src)
# ---------- RPM guide
name="rpm-guide"
cfg=dict(name=name,body=18,thr=0.45,
 skip=lambda l,p:l['txt'].startswith('RPM: Rapid Planning Method') or l['txt'].startswith('©') or (l['top']>1100 and re.match(r'^(www\.|\d+$)',l['txt'])) or l['txt']=='RPM',
 hmap=lambda l,b: 2 if l['size']>=27 else (3 if l['size']>=21 else 0),
 lskip=[r'RPM: Rapid Planning Method$'])
pages=parse(SRC+name+".xml");lay=layout_pages(name)
src="RPM: Rapid Planning Method guide, © 2025 (49 pages)"
f="rpm-fast-track/guide"
meta=lambda a,b:"**Source:** %s — pages %d–%d\n**Course:** RPM Fast Track"%(src,a,b)
emit(cfg,pages,lay,f,"00-front-matter.md","RPM Guide Front Matter: Cover, Opening Quote, Introduction and Session List",meta(1,4),(1,4),"RPM Fast Track",src)
ST=["The Power of RPM: Designing a Life on Your Terms","Why Your Current Planning System Is Failing You (And What to Do Instead)","The 3 Simple Questions That Will Instantly Transform Your Results","The RPM System in Action: From Idea to Execution","Leverage: The Key to Time, Freedom & Success","The Blueprint for an Extraordinary Life: Time, Focus & the Science of Feeling Good","Winning the Game of Life: Mastering RPM for Long-Term Success"]
grng=[(5,9),(10,16),(17,21),(22,26),(27,34),(35,43),(44,49)]
for i,r in enumerate(grng,1):
    emit(cfg,pages,lay,f,"session-%02d-%s.md"%(i,slug(ST[i-1])[:50]),"Session %d – %s"%(i,ST[i-1]),meta(*r),r,"RPM Fast Track",src)
json.dump(index,open(R+"source/reading_index.json","w"),indent=1)
print(len(index),"docs")
