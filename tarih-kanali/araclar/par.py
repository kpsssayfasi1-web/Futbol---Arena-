# Parallel render: N video-only segments, concat, then mux the full mix once.
import json, sys, subprocess, os
plan_p, out = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 4
t_from = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
plan = json.load(open(plan_p)); T = float(sys.argv[5]) if len(sys.argv) > 5 else plan['total']
FPS = 30; f0, f1 = round(t_from * FPS), round(T * FPS)
cuts = [f0 + (f1 - f0) * k // N for k in range(N + 1)]
d = os.path.dirname(os.path.abspath(out)); procs = []
for k in range(N):
    seg = f'{d}/seg{k}.mp4'
    procs.append(subprocess.Popen(['python3', 'render.py', plan_p, seg, f'{cuts[k] / FPS:.6f}', f'{cuts[k + 1] / FPS:.6f}', 'noaudio'],
                                  stdout=open(f'{d}/seg{k}.log', 'w'), stderr=subprocess.STDOUT))
for p in procs: p.wait()
assert all(p.returncode == 0 for p in procs), [p.returncode for p in procs]
open(f'{d}/segs.txt', 'w').write(''.join(f"file 'seg{k}.mp4'\n" for k in range(N)))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{d}/segs.txt', '-ss', f'{t_from:.3f}', '-t', f'{T - t_from:.3f}',
                '-i', plan['audio'], '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
                '-movflags', '+faststart', '-shortest', out], check=True)
print('done', out)
