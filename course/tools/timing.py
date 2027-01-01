import sys,time,subprocess,numpy as np
from faster_whisper import WhisperModel
name=sys.argv[1]; f=sys.argv[2]
raw=subprocess.run(["ffmpeg","-v","error","-t","120","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
a=np.frombuffer(raw,dtype=np.float32)
t=time.time()
m=WhisperModel(name,device="cpu",compute_type="int8",cpu_threads=4)
print("load",time.time()-t,flush=True)
t=time.time()
segs,info=m.transcribe(a,language="en",beam_size=1,vad_filter=True)
txt=" ".join(s.text for s in segs)
print(name,"elapsed for 120s audio",time.time()-t); print(txt[:300])
