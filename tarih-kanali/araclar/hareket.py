# Motion specs per image (coordinates in 1920x1080 image space). Used by canli.Scene.
WARM = (150, 200, 255)       # BGR warm dust
TUFF = (150, 175, 210)       # BGR tuff dust
def br(name, pos, neg=(), amp=0.011, period=3.4, phase=0.0, **kw):
    kw.setdefault('pick', 0)
    return dict(name=name, pos=pos, neg=list(neg), motion=('breath', dict(amp=amp, period=period, phase=phase)), **kw)

S = {}
S['s003'] = dict(flames=1.5, light=0.09, fx=[('motes', dict(box=(380, 150, 1400, 880), n=45, color=WARM, a=0.8))])
S['s004'] = dict(flames=1.2, light=0.07, flame_at=[(630, 310), (924, 344), (1780, 356), (1700, 850)],
                 layers=[br('p1', [(300, 640)], phase=0.0), br('p2', [(700, 660)], phase=1.3), br('p3', [(1000, 700)], phase=2.4),
                         br('p4', [(1220, 740)], phase=0.7), br('p5', [(1660, 660)], phase=3.1)],
                 fx=[('motes', dict(box=(0, 0, 1920, 900), n=40, color=WARM, a=0.6))])
S['s005'] = dict(flames=1.1, flame_at=[(430, 630), (1810, 510)],
                 layers=[dict(name='r3', pos=[(780, 580), (760, 720)], inpaint=True, motion=('bob', dict(amp=5, period=0.78, phase=1.1, vx=9))),
                         dict(name='r2', pos=[(960, 580), (960, 720)], inpaint=True, motion=('bob', dict(amp=5, period=0.74, phase=0.5, vx=9))),
                         dict(name='r1', pos=[(1320, 560), (1480, 520), (1300, 920), (1300, 300)], inpaint=True, motion=('bob', dict(amp=6, period=0.8, phase=0, vx=11)))],
                 fx=[('motes', dict(box=(0, 0, 1920, 1080), n=30, color=WARM, a=0.5))])
S['s006'] = dict(flames=1.0, flame_at=[(230, 310), (1870, 690)],
                 layers=[dict(name='chick', pos=[(780, 810)], motion=('peck', dict(amp=-20, period=1.25, pivot=(800, 850)))),
                         dict(name='bucket', pos=[(1360, 500)], motion=('pendulum', dict(amp=3, period=2.2, pivot=(1360, 410))))],
                 fx=[('motes', dict(box=(0, 200, 1920, 1080), n=35, color=WARM, a=0.55))])
S['s007'] = dict(flames=1.2, flame_at=[(450, 570), (1780, 590), (1240, 810), (1490, 860), (1200, 990)],
                 layers=[dict(name='k1', pos=[(660, 260)], clip=[('y', '<', 425)], inpaint=True, motion=('bob', dict(amp=4, period=0.8, vx=14))),
                         dict(name='k2', pos=[(920, 240)], clip=[('y', '<', 425)], inpaint=True, motion=('bob', dict(amp=4, period=0.76, phase=0.6, vx=14))),
                         dict(name='k3', pos=[(1520, 300)], clip=[('y', '<', 425)], inpaint=True, motion=('bob', dict(amp=4, period=0.82, phase=1.4, vx=14))),
                         br('f1', [(260, 620)], phase=0.4), br('f2', [(840, 800), (1040, 760)], phase=1.8), br('f3', [(1660, 880)], phase=2.6)])
S['s010'] = dict(light=0.0,
                 layers=[dict(name='upper', pos=[(920, 280), (1160, 540), (1390, 330), (1280, 460)], neg=[(880, 900), (480, 720)],
                              clip=[('y', '<', 660)], soft_edge=('bottom', 655, 30), inpaint=True,
                              motion=('swing', dict(amp=9, period=1.05, pivot=(940, 650)))),
                         dict(name='bulb', pos=[(1250, 150)], motion=('pendulum', dict(amp=4, period=2.4, pivot=(1245, 30))))],
                 fx=[('debris', dict(at=(1460, 400), period=1.05, dir=-1, floor=1000)),
                     ('glow', dict(at=[(1250, 165)], r=70, color=(120, 200, 255), a=45, var=0.25))])
S['s011'] = dict(flames=1.2, flame_at=[(1050, 680), (1560, 570)],
                 layers=[dict(name='bulb', pos=[(784, 126)], motion=('pendulum', dict(amp=3.5, period=2.6, pivot=(784, 30)))),
                         br('man', [(600, 320), (400, 520)], amp=0.01)],
                 fx=[('motes', dict(box=(780, 60, 1300, 900), n=90, color=(190, 225, 255), beam=((1120, 80), (930, 760), 110), a=1.0)),
                     ('fall', dict(kind='ash', box=(700, 0, 1700, 900), n=25, speed=40, wind=5, color=(170, 190, 215)))])
S['s012'] = dict(flames=1.6, light=0.1, fx=[('motes', dict(box=(600, 100, 1700, 1000), n=50, color=WARM, a=0.7))])
S['s020'] = dict(fx=[('fall', dict(kind='snow', n=260, speed=75, wind=25, color=(205, 205, 210))),
                     ('glow', dict(at=[(1500, 170)], r=60, color=(40, 120, 255), a=70, var=0.6)),
                     ('smoke', dict(at=(1500, 110), rate=3, life=5, rise=35, grow=22, r0=20, drift=12, color=(70, 70, 78), a=0.45))])
S['s022'] = dict(fx=[('glow', dict(at=[(1510, 230), (660, 280)], r=70, color=(40, 110, 255), a=80, var=0.6)),
                     ('smoke', dict(at=(1510, 200), rate=3, life=5, rise=45, grow=28, r0=24, drift=-10, color=(60, 60, 68), a=0.45, seed=2)),
                     ('smoke', dict(at=(660, 250), rate=2, life=5, rise=35, grow=20, r0=18, drift=8, color=(60, 60, 68), a=0.4, seed=3)),
                     ('embers', dict(at=(1510, 220), rate=14, life=1.6, rise=140, spread=30)),
                     ('fall', dict(kind='snow', n=220, speed=70, wind=20, color=(190, 190, 198)))])
S['s023'] = dict(fx=[('fall', dict(kind='ash', n=170, speed=55, wind=12, color=(120, 125, 138)))])
S['s026'] = dict(flames=1.3, flame_at=[(130, 800)],
                 layers=[dict(name='upper', pos=[(500, 260), (700, 540), (480, 560), (920, 380)], neg=[(440, 860), (130, 820)], pick=0,
                              clip=[('y', '<', 690)], soft_edge=('bottom', 685, 30), inpaint=True,
                              motion=('swing', dict(amp=8, period=1.1, pivot=(430, 690))))],
                 fx=[('debris', dict(at=(1000, 510), period=1.1, dir=0.6, floor=980))])
S['s029'] = dict(layers=[dict(name=f'b{i}', pos=[p], inpaint=True, motion=('bob', dict(amp=7, period=0.32 + 0.04 * i, phase=i, rot=5, vx=45 + 8 * i, vy=-10)))
                         for i, p in enumerate([(310, 100), (490, 260), (650, 180), (190, 300), (320, 370)])],
                 fx=[('birds', dict(y=(60, 250), n=3, vx=70, size=9, color=(110, 100, 110), seed=4))])
S['s036'] = dict(flames=1.3, light=0.08, cam=('spiral', dict(center=(900, 920))))
S['s037'] = dict(layers=[dict(name='riders', dark=((960, 450, 1700, 540), 95), inpaint=True, motion=('move', dict(dx=-50, ease=False, amp=2, period=0.5)))],
                 fx=[('smoke', dict(at=(1350, 520), rate=4, life=3.5, rise=10, grow=30, r0=10, drift=25, spread=160, color=(120, 160, 205), a=0.22))])
S['s054'] = dict(flames=1.6, light=0.1, flame_at=[(650, 530)],
                 layers=[dict(name='arm', pos=[(1480, 260), (1380, 440), (1460, 660), (1680, 900)], inpaint=True,
                              motion=('swing', dict(amp=5.5, period=1.15, pivot=(1720, 1080))))],
                 fx=[('debris', dict(at=(1150, 500), period=1.15, dir=-0.6, floor=1080))])
S['s059'] = dict(layers=[dict(name='s1', pos=[(1380, 300), (1400, 580)], pick=0, motion=('bob', dict(amp=5, period=0.95, rot=0.8))),
                         dict(name='s2', pos=[(900, 440)], pick=0, motion=('bob', dict(amp=4, period=0.9, phase=0.7, rot=0.8)))],
                 fx=[('fall', dict(kind='snow', n=380, speed=140, wind=70, sway=20))])
S['s062'] = dict(flames=1.3, light=0.08, flame_at=[(960, 830), (420, 300), (1050, 410), (1480, 440)],
                 layers=[br('sheep', [(200, 740)], amp=0.015, period=2.6), br('cow', [(1760, 500)], amp=0.012, period=3.0, phase=1),
                         br('goat', [(180, 460)], amp=0.012, period=2.8, phase=2), br('man', [(800, 520)], phase=0.5), br('girl', [(1300, 560)], phase=2.2)],
                 fx=[('embers', dict(at=(960, 840), rate=8, life=1.6, rise=110)),
                     ('smoke', dict(at=(960, 700), rate=3, life=3, rise=55, grow=26, r0=12, drift=6, color=(225, 228, 235), a=0.22)),
                     ('fall', dict(kind='snow', box=(820, 30, 1120, 520), n=40, speed=55, wind=6))])
S['s066'] = dict(layers=[dict(name='boy', pos=[(230, 660)], motion=('bob', dict(amp=4, period=0.7, rot=1))),
                         dict(name='camel1', pos=[(400, 640), (420, 480)], motion=('bob', dict(amp=3, period=0.9, phase=0.4, rot=0.6))),
                         dict(name='camel2', pos=[(600, 600)], motion=('bob', dict(amp=3, period=0.95, phase=1.2, rot=0.6))),
                         dict(name='sold', pos=[(1320, 600), (1460, 580)], motion=('bob', dict(amp=3, period=0.6, phase=0.2, rot=0.5)))],
                 fx=[('fall', dict(kind='rain', box=(950, 0, 1920, 1080), n=170, speed=1100, wind=-120, sway=0)),
                     ('lightning', dict(times=[0.7, 0.95, 3.0], bolt=(1580, 80, 1790, 340)))])
S['s069'] = dict(layers=[dict(name='flagL', poly=[[(372, 92), (300, 120), (240, 150), (170, 185), (75, 240), (140, 232), (215, 228), (160, 270), (85, 325), (200, 295), (280, 285), (355, 292)]],
                              motion=('wave', dict(pole='right', amp=11, lam=190, speed=1.3))),
                         dict(name='flagR', poly=[[(1668, 112), (1760, 135), (1820, 170), (1870, 215), (1915, 245), (1915, 330), (1860, 320), (1790, 300), (1720, 295), (1675, 295)]],
                              motion=('wave', dict(pole='left', amp=11, lam=190, speed=1.2)))],
                 fx=[('fall', dict(kind='snow', n=90, speed=60, wind=30))])
S['s071'] = dict(flames=1.1, flame_at=[(650, 670), (90, 330)],
                 layers=[br('boy', [(540, 240), (500, 520)], amp=0.012)],
                 fx=[('smoke', dict(at=(1450, 260), rate=5, life=4.5, rise=14, grow=34, r0=20, drift=-14, spread=170, color=(110, 140, 190), a=0.28))])
S['s077'] = dict(flames=1.1,
                 layers=[dict(name=n, pos=pp, pick=0, inpaint=True, motion=('move', dict(dx=34, amp=5, period=0.75, phase=ph, ease=False)))
                         for n, pp, ph in [('man', [(640, 480), (560, 360)], 0), ('woman', [(920, 560)], 0.8), ('kid', [(1120, 680)], 1.6), ('goat', [(1280, 760)], 0.4)]],
                 flame_attach=[(730, 400, 'man')])
S['s079'] = dict(flames=1.2, flame_at=[(300, 840)], shake=dict(period=0.62, amp=3.0),
                 layers=[dict(name=f'feet{i}', pos=pp, neg=[(1100, 200)], pick=0, clip=[('y', '<', 335)], inpaint=True,
                              motion=('move', dict(dx=60, amp=4, period=0.62, phase=i * 1.0, ease=False)))
                         for i, pp in enumerate([[(740, 260), (950, 270), (840, 150)], [(1300, 250), (1540, 250), (1420, 120)], [(1810, 260), (1830, 120)]])],
                 fx=[('fall', dict(kind='ash', box=(250, 330, 1750, 700), n=60, speed=45, wind=0, sway=6, color=(185, 200, 220)))])
S['s080'] = dict(flames=1.6, light=0.1, flame_add=[(302, 770, 34, 52)],
                 layers=[br('dad', [(740, 300)], phase=0), br('boy', [(780, 640)], phase=1.2), br('mom', [(1140, 300)], phase=2.1), br('girl', [(1440, 600)], phase=0.6)])
S['s087'] = dict(flames=1.2, flame_at=[(220, 370)],
                 layers=[dict(name='boy', pos=[(560, 200), (520, 440), (480, 580)], inpaint=True, motion=('bob', dict(amp=10, period=0.72, rot=1.5))),
                         dict(name='girl', pos=[(880, 200), (860, 440)], inpaint=True, motion=('bob', dict(amp=10, period=0.72, phase=1.57, rot=1.5))),
                         br('man', [(1480, 520)])],
                 fx=[('flow', dict(box=(1000, 660, 1200, 870), amp=4, speed=240))])
S['s088'] = dict(flames=1.3, flame_at=[(260, 300), (1360, 920)],
                 layers=[dict(name='baker', pos=[(680, 320)], pick=0, motion=('bob', dict(amp=3, period=1.1, rot=0.5)))],
                 fx=[('flow', dict(box=(780, 20, 980, 560), amp=7, speed=-160, down=False, scale=10, glint=0)),
                     ('smoke', dict(at=(880, 520), rate=3, life=3, rise=60, grow=20, r0=10, drift=8, color=(230, 232, 238), a=0.18))])
S['s095'] = dict(flames=1.4, light=0.09,
                 fx=[('embers', dict(at=(700, 760), rate=10, life=1.7, rise=120)),
                     ('smoke', dict(at=(720, 520), rate=3, life=3.2, rise=55, grow=26, r0=14, drift=10, color=(225, 228, 235), a=0.2))])
S['s097'] = dict(flames=1.0,
                 fx=[('air', dict(paths=[[(960, 40), (960, 770)], [(955, 160), (900, 200), (810, 215)], [(955, 380), (900, 420), (810, 440)],
                                         [(955, 600), (905, 640), (820, 660)], [(965, 270), (1020, 310), (1110, 330)], [(965, 500), (1020, 540), (1110, 560)]],
                                  n=55, speed=0.3, width=8)),
                     ('smoke', dict(at=(1290, 660), rate=3, life=2.6, rise=45, grow=18, r0=8, drift=4, color=(230, 232, 238), a=0.2))])
S['s099'] = dict(layers=[dict(name='rope', pos=[(910, 320), (950, 660)], clip=[('y', '>', 130)], soft_edge=('top', 130, 25),
                              motion=('pendulum', dict(amp=1.8, period=2.6, pivot=(905, 110))))],
                 fx=[('drips', dict(at=(950, 790), water=950, period=0.85, rspeed=80)),
                     ('flow', dict(box=(640, 880, 1300, 1080), amp=2, speed=40, scale=8, glint=25))])
S['s101'] = dict(flames=1.0,
                 fx=[('flow', dict(box=(180, 170, 560, 960), amp=5, speed=320, scale=5, glint=70)),
                     ('grain', dict(at=(1456, 250), to=330, spread=5, color=(150, 205, 235))),
                     ('grain', dict(at=(1220, 830), to=940, spread=6, color=(215, 235, 245), seed=2))])
S['s103'] = dict(flames=1.2,
                 layers=[dict(name='stone', pos=[(1250, 500), (1000, 300), (1500, 700)], neg=[(450, 600)], inpaint=True,
                              motion=('roll', dict(x0=-55, x1=0, R=410, t0=0.0, t1=3.3))),
                         dict(name='pole', poly=[[(330, 760), (985, 468), (1005, 520), (350, 822)]], inpaint=True,
                              motion=('aim', dict(pivot=(345, 792), tip=(990, 494), target='stone'))),
                         dict(name='men', pos=[(300, 600), (550, 600), (200, 900)], motion=('lean', dict(amp=-1.2, period=0.9, pivot=(250, 980), dx=4)))],
                 fx=[('smoke', dict(at=(1250, 975), rate=5, life=1.6, rise=25, grow=40, r0=10, drift=40, spread=60, color=TUFF, a=0.25))])
S['s104'] = dict(flames=1.2,
                 layers=[dict(name='stone', pos=[(1180, 500), (980, 300), (1350, 760)], inpaint=True, motion=('roll', dict(x0=-35, x1=0, R=400))),
                         dict(name='man', pos=[(680, 660), (520, 880)], motion=('lean', dict(amp=2.0, period=1.5, pivot=(560, 980), dx=6)))])
S['s105'] = dict(flames=1.3,
                 layers=[dict(name='sold', pos=[(660, 460), (600, 680), (880, 540), (400, 720)], motion=('lean', dict(amp=1.6, period=1.3, pivot=(520, 1060), dx=5)))])
S['s106'] = dict(flames=1.7, light=0.1, layers=[br('sold', [(480, 520)], amp=0.01)])
S['s107'] = dict(flames=1.3, flame_attach=[(1490, 740, 'man')],
                 layers=[dict(name='man', pos=[(1200, 520), (960, 660), (960, 860)], inpaint=True, motion=('move', dict(dx=26, amp=5, period=1.2)))])
S['s109'] = dict(flames=1.4, flame_attach=[(1740, 470, 's1'), (850, 470, 's2'), (410, 520, 's3')],
                 layers=[dict(name='s3', pos=[(280, 540)], pick=0, inpaint=True, motion=('move', dict(dx=22, amp=4, period=1.2, phase=1.0))),
                         dict(name='s2', pos=[(660, 480)], pick=0, inpaint=True, motion=('move', dict(dx=24, amp=4, period=1.2, phase=0.5))),
                         dict(name='s1', pos=[(1400, 460), (1080, 660)], inpaint=True, motion=('move', dict(dx=26, amp=5, period=1.2)))])
S['s110'] = dict(flames=1.4, flame_attach=[(620, 330, 'sold')],
                 layers=[dict(name='sold', pos=[(480, 400), (460, 520)], inpaint=True, motion=('move', dict(dy=12, grow=0.05, amp=4, period=0.7))),
                         br('man', [(1400, 520)])])
S['s115'] = dict(flames=1.3, flame_attach=[(280, 560, 'man'), (1116, 490, 'woman'), (1370, 460, 'old'), (1550, 420, 'kid')],
                 layers=[dict(name=n, pos=pp, inpaint=True, motion=('move', dict(dx=-40, amp=4, period=0.8, phase=ph, ease=False)))
                         for n, pp, ph in [('kid', [(1540, 440)], 1.7), ('old', [(1360, 420)], 1.2), ('woman', [(1190, 480)], 0.7),
                                           ('donkey', [(900, 500), (705, 480)], 0.3), ('man', [(460, 440), (520, 720)], 0)]])
S['s116'] = dict(fx=[('motes', dict(box=(700, 40, 1400, 1000), n=110, color=(200, 230, 255), beam=((1170, 70), (900, 920), 150), a=1.0)),
                     ('glow', dict(at=[(1170, 80)], r=90, color=(200, 230, 255), a=40, var=0.2))])
S['s122'] = dict(flames=1.0, flame_at=[(1800, 380)],
                 fx=[('fall', dict(kind='leaf', box=(0, 0, 1400, 1080), n=26, speed=80, wind=45, sway=30))])
S['s124'] = dict(flames=1.4, light=0.08, flame_at=[(450, 360)], fx=[('motes', dict(box=(0, 0, 1920, 1080), n=50, color=WARM, a=0.6))])
S['s126'] = dict(flames=1.3, light=0.08,
                 layers=[br('a', [(480, 340)], phase=0), br('b', [(760, 400)], phase=1.1), br('c', [(1100, 400)], phase=2.0), br('d', [(1480, 400)], phase=0.5)])
S['s133'] = dict(flames=1.0, flame_at=[(1170, 560), (1870, 890), (980, 800)],
                 layers=[dict(name='arm', pos=[(1060, 320), (880, 120)], inpaint=True, motion=('pendulum', dict(amp=3.5, period=2.4, pivot=(500, 240))))],
                 fx=[('debris', dict(at=(1080, 430), times=[0.5, 1.7, 2.9], dir=-0.4, floor=900)),
                     ('smoke', dict(at=(1050, 520), rate=4, life=2.5, rise=20, grow=35, r0=12, drift=-10, spread=60, color=TUFF, a=0.2))])
S['s134'] = dict(fx=[('radar', dict(at=(940, 470), period=0.9, color=(210, 220, 70))),
                     ('glow', dict(at=[(600, 900), (1100, 880), (1500, 820), (300, 950)], r=110, color=(40, 150, 255), a=35, var=0.7))])
S['s135'] = dict(flames=1.0, fx=[('stars', dict(box=(900, 0, 1920, 330), n=70, mask=90)),
                                 ('smoke', dict(at=(890, 80), rate=2, life=4, rise=35, grow=16, r0=8, drift=12, color=(200, 200, 215), a=0.18))])
S['s136'] = dict(flames=1.0, fx=[('stars', dict(box=(0, 0, 1920, 110), n=50, mask=90))])
# --- hook scenes ---
S['s001'] = dict(flames=1.4, light=0.08,
                 layers=[dict(name='rope', poly=[[(828, 235), (852, 235), (880, 700), (835, 700)]], soft_edge=('top', 240, 25),
                              motion=('pendulum', dict(amp=2.2, period=2.8, pivot=(840, 230)))),
                         br('man', [(780, 90), (740, 170)], phase=0.3), br('wom', [(1200, 150)], phase=1.5),
                         br('weav', [(340, 760)], phase=2.2), br('grind', [(1660, 780)], phase=0.9)],
                 fx=[('motes', dict(box=(0, 0, 1920, 1080), n=45, color=WARM, a=0.6))])
S['s002'] = dict(flames=1.4, light=0.08,
                 layers=[dict(name='rope', poly=[[(895, 240), (915, 240), (930, 650), (890, 650)]], soft_edge=('top', 245, 25),
                              motion=('pendulum', dict(amp=1.8, period=3.0, pivot=(905, 235))))],
                 fx=[('motes', dict(box=(500, 200, 1400, 1080), n=40, color=WARM, a=0.6))])
S['s008'] = dict(flames=1.3, light=0.07, flame_box=(0, 400, 1920, 1080),
                 fx=[('birds', dict(y=(70, 220), n=5, vx=70, size=9, color=(70, 60, 60))),
                     ('motes', dict(box=(0, 450, 1920, 1080), n=40, color=WARM, a=0.55))])
S['s009'] = dict(layers=[dict(name='boy', pos=[(700, 420), (680, 620), (720, 900)], inpaint=True,
                              motion=('move', dict(dx=34, amp=5, period=0.9, ease=False)))],
                 fx=[('fall', dict(kind='leaf', box=(0, 0, 1300, 1080), n=10, speed=60, wind=30, sway=25))])
S['s014'] = dict(flames=1.6, light=0.1, fx=[('motes', dict(box=(0, 0, 1920, 1080), n=55, color=WARM, a=0.7)),
                                           ('smoke', dict(at=(232, 700), rate=1.2, life=3.5, rise=90, grow=40, r0=10, drift=6, color=(200, 205, 215), a=0.18))])
S['s015'] = dict(flames=1.4, light=0.08, flame_at=[(1250, 560), (1870, 570), (1390, 650)],
                 layers=[dict(name='boy', pos=[(980, 260), (900, 560), (1180, 560)], neg=[(400, 300)], pick=0,
                              motion=('breath', dict(amp=0.012, period=3.0)))],
                 flame_attach=[(1250, 560, 'boy')],
                 fx=[('motes', dict(box=(1200, 0, 1920, 1080), n=35, color=WARM, a=0.6))])
S['s017'] = dict(flames=1.5, light=0.08,
                 fx=[('motes', dict(box=(1300, 160, 1750, 1000), n=110, color=(170, 225, 255), beam=((1460, 180), (1620, 900), 140), a=1.0)),
                     ('glow', dict(at=[(1500, 300)], r=120, color=(120, 200, 255), a=30, var=0.2))])
S['s018'] = dict(flames=1.3, flame_attach=[(380, 410, 'wb'), (1020, 560, 'mom')],
                 layers=[dict(name=n, pos=pp, pick=0, inpaint=True, motion=('move', dict(dx=24, amp=4, period=0.85, phase=ph, ease=False)))
                         for n, pp, ph in [('don', [(140, 360)], 0.2), ('girl', [(240, 470)], 1.4), ('wb', [(340, 400), (320, 500)], 0.6),
                                           ('old', [(520, 330), (500, 500)], 1.1), ('boy', [(680, 520)], 0.0),
                                           ('mom', [(880, 520), (900, 700)], 0.9), ('man', [(1240, 560), (1200, 800)], 0.3)]])
