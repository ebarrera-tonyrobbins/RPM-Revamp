import glob,re,sys
bad=[]
for f in sorted(glob.glob("/workspace/rpm-course-docs/audio-transcripts/*/*/*.md")):
    t=open(f).read().split("\n---\n",1)[-1]
    na=[c for c in t if ord(c)>127 and c not in "’‘“”—–…éè®™°½"]
    words=len(t.split())
    if len(na)>0 or words<20: bad.append((f.split("audio-transcripts/")[1],len(na),words))
print(len(glob.glob("/workspace/rpm-course-docs/audio-transcripts/*/*/*.md")),"files; flagged:",bad)
