import sys,os,re,subprocess,json
sys.path.insert(0,"/workspace/rpm-course-docs/scripts")
from pdf2md import *
R="/workspace/rpm-course-docs/"
SRC=R+"source/pdf/"
OUT=R+"reading/"
def layout_pages(name):
    return open(SRC+name+".txt").read().split("\f")
def slug(s):
    s=re.sub(r'[^a-z0-9]+','-',s.lower().replace('&','and')).strip('-'); return s[:70]
def render(name,n,dpi=70):
    d=OUT+"figures/"+name+"/"; os.makedirs(d,exist_ok=True)
    f=d+"p-%03d.png"%n
    if not os.path.exists(f):
        subprocess.run(["pdftoppm","-r",str(dpi),"-png","-singlefile","-f",str(n),"-l",str(n),SRC+name+".pdf",f[:-4]],stderr=subprocess.DEVNULL)
    return f
HF=re.compile(r'^\s*(©.*|www\.tonyrobbins\.com.*|\d+\s*)$')
def clean_layout(txt,extra=()):
    out=[]
    for l in txt.splitlines():
        if HF.match(l): continue
        if any(re.match(e,l.strip()) for e in extra): continue
        out.append(l.rstrip())
    s="\n".join(out).strip("\n")
    return re.sub(r'\n{3,}','\n\n',s)
PATCH=R+"scripts/patches/"
def note_for(cfg,n,reldir):
    nf=R+"scripts/notes/"+cfg['name']+"/p%03d.md"%n
    if os.path.exists(nf):
        fig=render(cfg['name'],n)
        return "\n**Figure note (page %d, described from the page image):**\n\n"%n+open(nf).read().strip()+"\n\n![page %d](%s)\n"%(n,os.path.relpath(fig,reldir))
    return ""
def page_block(cfg,pages,lay,n,reldir):
    return _page_block(cfg,pages,lay,n,reldir)+note_for(cfg,n,reldir)
def _page_block(cfg,pages,lay,n,reldir):
    pf=PATCH+cfg['name']+"/p%03d.md"%n
    pg=pages[n-1]
    marker="\n*— p. %d —*\n"%n
    if os.path.exists(pf):
        body=open(pf).read().strip()
        fig=render(cfg['name'],n)
        return marker+"\n"+body+"\n\n![page %d](%s)\n"%(n,os.path.relpath(fig,reldir))
    sc=garble_score(pg,cfg['body'])
    if sc>cfg.get('thr',0.45):
        fig=render(cfg['name'],n)
        t=clean_layout(lay[n-1],cfg.get('lskip',()))
        raw=subprocess.run(["pdftotext","-raw","-f",str(n),"-l",str(n),SRC+cfg['name']+".pdf","-"],capture_output=True,text=True).stdout
        rl=[l for l in raw.splitlines() if l.strip() and not re.match(r'^(www\.|©|\d+$|DAY\d+|TIMEOFYOURLIFE|TIME OF YOUR LIFE(®)?$|RPM: Rapid Planning Method$)',l.strip())]
        return marker+"\n*(form / table / diagram page — page image linked; two text views below: the visual layout, then the same text in the PDF's reading order)*\n\n**Layout view**\n\n```text\n"+t+"\n```\n\n**Reading-order view**\n\n```text\n"+"\n".join(rl)+"\n```\n\n![page %d](%s)\n"%(n,os.path.relpath(fig,reldir))
    body=postprocess(page_md(pg,cfg['body'],cfg['skip'],cfg['hmap']))
    return marker+"\n"+body+"\n"
def write_doc(path,title,meta,blocks):
    os.makedirs(os.path.dirname(path),exist_ok=True)
    open(path,"w").write("# "+title+"\n\n"+meta+"\n\n---\n"+"".join(blocks)+"\n")
