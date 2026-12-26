import time,torch,soundfile as sf,sys,os
os.environ['HF_HUB_OFFLINE']='1'
from diffusers import AceStepPipeline
torch.set_num_threads(4); D='/root/.cache/huggingface/hub/models--ACE-Music--acestep-v15-xl-turbo-diffusers/snapshots'; D+='/'+os.listdir(D)[0]
p=AceStepPipeline.from_pretrained(D,torch_dtype=torch.bfloat16,low_cpu_mem_usage=True); p.vae.to(torch.float32); _d=p.vae.decode; p.vae.decode=lambda z,*k,**w:_d(z.float(),*k,**w)
ORT='instrumental, no vocals, cinematic orchestral film score, historical war documentary, real orchestra, wide concert hall recording, high fidelity, '
C=dict(
 a=('dark ominous opening, low cellos and double basses in a pulsing ostinato, distant military snare, low brass swells, deep taiko and bendir frame drum, tension slowly rising, World War One naval fleet approaching',40,92),
 b=('quiet night, stealth and secrecy, solo ney flute over soft tremolo strings, sparse pizzicato double bass, gentle bendir heartbeat, muted, mysterious, fragile, very soft',40,72),
 c=('battle build-up, urgent staccato strings, war drums, snare rolls, horns rising, growing louder and faster, suspenseful crescendo to a climax',32,112),
 d=('tragic aftermath, heavy slow low brass and full string section lament, deep sustained bass, mournful solo cello, solemn, large scale loss at sea',36,66),
 e=('noble and moving finale, warm strings and french horns, hopeful solemn theme, soft timpani, emotional resolution, victory of the small against the great, broad ending chord',36,72))
only=sys.argv[1].split(',') if len(sys.argv)>1 else list(C); seeds=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '1,2,3').split(',')]
for s in seeds:
    for k in only:
        f=f'muzik/{k}-{s}.wav'
        if os.path.exists(f): continue
        t=time.time(); pr,sn,bpm=C[k]
        with torch.no_grad(): x=p(prompt=ORT+pr,lyrics='[Instrumental]',audio_duration=float(sn),num_inference_steps=8,bpm=bpm,keyscale='D minor',timesignature='4',generator=torch.Generator().manual_seed(s*1000+ord(k))).audios[0]
        x=x.float().cpu().numpy(); sf.write(f,x.T if x.shape[0]<8 else x,48000); print(f,x.shape,round(time.time()-t),'sn',flush=True)
