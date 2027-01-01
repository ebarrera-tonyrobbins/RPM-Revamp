import sys;sys.path.insert(0,"scripts")
from pdf2md import *
pages=parse("source/pdf/toyl-workbook.xml")
body=15
def skip(l,p): return l['top']<100 or l['top']>1000
def hmap(l,body):
    if l['size']>=30: return 2
    if l['size']>=19 and l['bold']>0.8 and len(l['txt'])<120: return 3
    return 0
for n in map(int,sys.argv[1:]):
    print("=====",n);print(page_md(pages[n-1],body,skip,hmap))
