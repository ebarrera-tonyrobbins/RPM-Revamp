import sys,time,subprocess,numpy as np
from faster_whisper import WhisperModel
f=sys.argv[1]; vad=sys.argv[2]=="1"; name=sys.argv[3]
raw=subprocess.run(["ffmpeg","-v","error","-t","60","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
a=np.frombuffer(raw,dtype=np.float32)
m=WhisperModel(name,device="cpu",compute_type="int8",cpu_threads=2)
t=time.time()
segs,info=m.transcribe(a,language="en",beam_size=int(sys.argv[4]),vad_filter=vad,condition_on_previous_text=False,no_speech_threshold=None,log_prob_threshold=None,compression_ratio_threshold=None)
for s in segs: print("%.0f"%s.start,s.text)
print("elapsed",time.time()-t)
