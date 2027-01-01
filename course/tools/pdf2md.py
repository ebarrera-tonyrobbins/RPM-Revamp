import re,html,collections,json,sys
def parse(xmlpath):
    s=open(xmlpath).read()
    fonts={m.group(1):(int(m.group(2)),m.group(3),m.group(4)) for m in re.finditer(r'<fontspec id="(\d+)" size="(\d+)" family="([^"]*)" color="([^"]*)"',s)}
    pages=[]
    for pm in re.finditer(r'<page number="(\d+)"[^>]*height="(\d+)" width="(\d+)">(.*?)</page>',s,re.S):
        items=[]
        for m in re.finditer(r'<text top="(-?\d+)" left="(-?\d+)" width="(\d+)" height="(\d+)" font="(\d+)">(.*?)</text>',pm.group(4),re.S):
            raw=m.group(6)
            bold=('<b>' in raw) or 'Semibold' in fonts[m.group(5)][1] or 'Bold' in fonts[m.group(5)][1]
            ital='<i>' in raw
            txt=html.unescape(re.sub(r'<[^>]+>','',raw))
            items.append(dict(top=int(m.group(1)),left=int(m.group(2)),w=int(m.group(3)),h=int(m.group(4)),size=fonts[m.group(5)][0],fam=fonts[m.group(5)][1],color=fonts[m.group(5)][2],bold=bold,ital=ital,txt=txt))
        pages.append(dict(n=int(pm.group(1)),H=int(pm.group(2)),W=int(pm.group(3)),items=items))
    return pages
def lines_of(page):
    items=sorted(page['items'],key=lambda i:(i['top'],i['left']))
    lines=[]
    for it in items:
        if not it['txt'].strip(): 
            continue
        for L in lines:
            if abs(L['top']-it['top'])<=max(3,it['h']*0.3) and abs(L['h']-it['h'])<=max(4,it['h']*0.5):
                L['items'].append(it);break
        else:
            lines.append(dict(top=it['top'],h=it['h'],items=[it]))
    out=[]
    for L in lines:
        its=sorted(L['items'],key=lambda i:i['left'])
        txt='';prev=None
        for i in its:
            t=i['txt']
            seg=t
            if prev is not None:
                gap=i['left']-(prev['left']+prev['w'])
                if gap>25: txt=txt.rstrip()+'  ·  '
                elif gap>2 and not txt.endswith(' ') and not seg.startswith(' '): txt+=' '
            txt+=seg;prev=i
        size=max(i['size'] for i in its)
        # char-weighted bold
        tot=sum(len(i['txt'].strip()) for i in its) or 1
        b=sum(len(i['txt'].strip()) for i in its if i['bold'])/tot
        out.append(dict(top=L['top'],h=L['h'],left=its[0]['left'],right=max(i['left']+i['w'] for i in its),size=size,bold=b,txt=re.sub(r'\s+',' ',txt).strip(),its=its,fam=its[0]['fam']))
    out.sort(key=lambda l:(l['top'],l['left']))
    return out
BUL=re.compile(r'^([•●○▪■◦\u2022\u25cf\uf0b7\uf0a7\u2023-]|\d+[.)])\s*')
def inline(L):
    # inline bold/italic markup for partial bold lines
    its=L['its']
    if L['bold']>0.95 or L['bold']==0: return L['txt']
    parts=[];prev=None
    for i in its:
        t=i['txt']
        if i['bold'] and t.strip(): parts.append(('b',t))
        else: parts.append(('n',t))
    s=''
    cur=None;buf=''
    for k,t in parts+[('end','')]:
        if k!=cur:
            if buf:
                if cur=='b': 
                    lead=len(buf)-len(buf.lstrip());trail=len(buf)-len(buf.rstrip())
                    s+=buf[:lead]+'**'+buf.strip()+'**'+buf[len(buf)-trail:] if trail else buf[:lead]+'**'+buf.strip()+'**'
                else: s+=buf
            buf='';cur=k
        buf+=t
    s=re.sub(r'\*\*\s*\*\*','',s)
    return re.sub(r'\s+',' ',s).strip()
def page_md(page,body,skip,hmap):
    """skip(line,page)->True to drop. hmap(line,body)-> heading level or 0"""
    ls=[l for l in lines_of(page) if not skip(l,page)]
    if not ls: return ''
    maxright=max([l['right'] for l in ls if l['size']==body] or [0])
    out=[];i=0
    prev=None
    for l in ls:
        lvl=hmap(l,body)
        txt=inline(l) if lvl==0 else l['txt']
        if not txt: continue
        if lvl:
            if prev and prev[0]=='h' and prev[1]==lvl and abs(l['top']-prev[2])<l['h']*2.2:
                out[-1]+=' '+txt
            else:
                out.append('#'*lvl+' '+txt)
            prev=('h',lvl,l['top'],l);continue
        bm=BUL.match(txt)
        if bm and (txt[0] in '•●○▪■◦\u2022\uf0b7\uf0a7\u2023-' ):
            out.append('- '+txt[bm.end():]);prev=('li',l['top'],l);continue
        # wrap merge
        if prev and prev[0] in ('p','li') and l['top']-prev[2]['top']<=prev[2]['h']*1.6 and prev[2]['right']>maxright-70 and abs(l['left']-prev[2]['left'])<40+ (30 if prev[0]=='li' else 0) and l['size']==prev[2]['size'] and not bm:
            out[-1]+=' '+txt;prev=(prev[0],prev[1],l)
            # fix tuple
            prev=(prev[0],prev[2]['top'],prev[2]);continue
        out.append(txt);prev=('p',l['top'],l)
    return '\n\n'.join(o if not o.startswith('- ') else o for o in out)

def postprocess(md):
    md=re.sub(r'(\n- [^\n]*)\n\n(?=- )',r'\1\n',md)
    md=md.replace('\u00a0',' ')
    return md
def garble_score(page,body):
    ls=lines_of(page)
    if not ls: return 0
    short=sum(1 for l in ls if len(l['txt'])<7)
    dots=sum(l['txt'].count(' · ') for l in ls)
    r=(short+dots)/max(len(ls),1)
    nd=sum(1 for l in ls if ' · ' in l['txt'])
    dup=sum(1 for l in ls if len(l['txt'])>8 and re.fullmatch(r'(.{4,}?)\1',l['txt']))
    bl=sum(1 for l in ls if l['txt'] in ('•','-','●','','○'))
    return max(r, 0.6 if (nd>=3 or dup>=1 or bl>=2) else 0)
