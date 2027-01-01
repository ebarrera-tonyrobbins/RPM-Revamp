import sys,time,subprocess,numpy as np
from faster_whisper import WhisperModel
f=sys.argv[1]; mode=sys.argv[2]; T=sys.argv[3]
raw=subprocess.run(["ffmpeg","-v","error","-t",T,"-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
a=np.frombuffer(raw,dtype=np.float32)
import os
m=WhisperModel("distil-large-v3",device="cpu",compute_type=os.environ.get("CT","int8"),cpu_threads=int(os.environ.get("TH","8")))
kw=dict(language="en",beam_size=5,condition_on_previous_text=False)
if mode=="vad": kw.update(vad_filter=True,vad_parameters=dict(threshold=0.35,min_silence_duration_ms=2000,speech_pad_ms=400))
if mode=="novad": pass
if mode=="novad_nothr": kw.update(temperature=0.0,no_speech_threshold=None,log_prob_threshold=None,compression_ratio_threshold=None)
t=time.time()
segs,info=m.transcribe(a,**kw)
print(mode," ".join(s.text.strip() for s in segs)[:700]); print("elapsed",time.time()-t)
