import time,torch,soundfile as sf,sys,os,glob
os.environ['HF_HUB_OFFLINE']='1'
from diffusers import AceStepPipeline
torch.set_num_threads(4)
D=glob.glob('/root/.cache/huggingface/hub/models--ACE-Music--acestep-v15-xl-turbo-diffusers/snapshots/*')[0]
p=AceStepPipeline.from_pretrained(D,torch_dtype=torch.bfloat16,low_cpu_mem_usage=True)
p.vae.to(torch.float32); _d=p.vae.decode; p.vae.decode=lambda z,*k,**w:_d(z.float(),*k,**w)
ORT='instrumental, no vocals, background underscore for narration, high fidelity, uncluttered, '
C=dict(
 tuzak=('sneaky playful suspense, heist film, plucked pizzicato strings, soft upright bass, light brushed percussion, ticking clock, curiosity, tension slowly rising to a tight climax',64,100,'D minor'),
 hikaye=('emotional historical drama, warm felt piano, solo cello melody, soft string pad, nostalgic, wonder, gently growing, bittersweet ending',56,76,'A minor'),
 deney=('modern documentary tension, pulsing analog synth bass, muted staccato strings, light electronic percussion, focused, competitive duel, steady build',40,108,'E minor'))
for s in [1,2]:
  for k in C:
    f=f'ham/{k}-{s}.wav'
    if os.path.exists(f): continue
    t=time.time(); pr,sn,bpm,key=C[k]
    with torch.no_grad(): x=p(prompt=ORT+pr,lyrics='[Instrumental]',audio_duration=float(sn),num_inference_steps=8,bpm=bpm,keyscale=key,timesignature='4',generator=torch.Generator().manual_seed(s*1000+ord(k[0]))).audios[0]
    x=x.float().cpu().numpy(); sf.write(f,x.T if x.shape[0]<8 else x,48000); print(f,x.shape,round(time.time()-t),'sn',flush=True)
