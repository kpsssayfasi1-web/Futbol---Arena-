import sys, json, time
sys.path.insert(0, '.')
import render
plan = json.load(open('plan.json')); k, n = int(sys.argv[1]), int(sys.argv[2])
seen = set(); todo = []
for s in plan['scenes']:
    if render.use_parallax(s) and s['img'] not in seen: seen.add(s['img']); todo.append(s)
for i, s in enumerate(todo):
    if i % n != k: continue
    t0 = time.time(); render.shot_for(s); render._shots.clear(); print(s['img'], '%.1fs' % (time.time() - t0), flush=True)
