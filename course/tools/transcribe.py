import sys,os,json,time,subprocess,numpy as np,fcntl
from faster_whisper import WhisperModel
R="/workspace/rpm-course-docs/"
MODEL="distil-large-v3"
man=json.load(open(R+"source/manifest.json"))
wid=sys.argv[1]; threads=int(sys.argv[2])
m=WhisperModel(MODEL,device="cpu",compute_type="float32",cpu_threads=threads)
def fmt(s):
    s=int(round(s)); h,r=divmod(s,3600); mi,se=divmod(r,60)
    return f"{h}:{mi:02d}:{se:02d}" if h else f"{mi}:{se:02d}"
def out_path(x):
    return R+"audio-transcripts/"+x["course_folder"]+"/session-%02d/"%x["session_index"]+os.path.basename(x["path"])[:-4]+".md"
def claim(x):
    p=out_path(x)
    if os.path.exists(p): return False
    os.makedirs(os.path.dirname(p),exist_ok=True)
    lock=p+".lock"
    try: fd=os.open(lock,os.O_CREAT|os.O_EXCL|os.O_WRONLY); os.close(fd); return True
    except FileExistsError: return False
def do(x):
    f=R+x["path"]
    dur=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",f],capture_output=True,text=True).stdout.strip())
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
    a=np.frombuffer(raw,dtype=np.float32)
    t=time.time()
    segs,_=m.transcribe(a,language="en",beam_size=5,temperature=0.0,compression_ratio_threshold=None,log_prob_threshold=None,vad_filter=True,vad_parameters=dict(threshold=0.35,min_silence_duration_ms=2000,speech_pad_ms=400),condition_on_previous_text=False)
    paras=[];cur=[];last=None;n=0
    for s in segs:
        txt=s.text.strip()
        if not txt: continue
        if cur and ((s.start-last)>1.5 or n>=6):
            paras.append(" ".join(cur));cur=[];n=0
        cur.append(txt);n+=1;last=s.end
    if cur: paras.append(" ".join(cur))
    p=out_path(x)
    hdr=f"""# {x['track']}

- **Course:** {x['course']}
- **Day / Session:** {x['session']}
- **Track number:** {x['track_number']}
- **Track title:** {x['track']}
- **Duration:** {fmt(dur)} ({dur:.0f} s)
- **Source audio:** `{x['path']}`
- **Transcription:** faster-whisper {MODEL} (float32, CPU), automatic; may contain minor recognition errors.

---

"""
    open(p+".tmp","w").write(hdr+"\n\n".join(paras)+"\n")
    os.replace(p+".tmp",p)
    os.remove(p+".lock")
    print(f"[{wid}] done {x['path']} dur={dur:.0f}s took={time.time()-t:.0f}s",flush=True)
while True:
    todo=False
    for x in man:
        p=out_path(x)
        if os.path.exists(p) or os.path.exists(p+'.failed'): continue
        todo=True
        f=R+x["path"]
        if not os.path.exists(f): continue
        if claim(x):
            try: do(x)
            except Exception as e:
                print(f"[{wid}] FAIL {x['path']} {e}",flush=True)
                try: os.remove(out_path(x)+".lock")
                except: pass
                open(R+"transcribe.failures","a").write(x["path"]+" "+str(e)+"\n")
                # mark so we don't loop forever
                open(out_path(x)+".failed","w").write(str(e))
            break
    else:
        if not todo: break
        time.sleep(20)
