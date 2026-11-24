import json,sys,collections
f=sys.argv[1];sid=sys.argv[2] if len(sys.argv)>2 else None;t0=int(sys.argv[3]) if len(sys.argv)>3 else 0
rows=[]
for l in open(f):
    try:r=json.loads(l)
    except: continue
    rows.append(r)
sids=[r['s'] for r in rows if r['k']=='boot']
sid=sid if sid and sid!='-' else (sids[-1] if sids else rows[-1]['s'])
R=[r for r in rows if r['s']==sid and r['t']>=t0]
dur=(R[-1]['t']-R[0]['t'])/1000
c=collections.Counter(r['k'] for r in R)
gaps=[r['gap'] for r in R if r['k']=='vp'];flips=sum(1 for a,b in zip(gaps,gaps[1:]) if a!=b)
print('session',sid,'dur %.1fs'%dur,dict(c))
print('gap flips',flips,'= %.1f/s'%(flips/max(dur,.1)),'distinct',collections.Counter(gaps))
print('inner heights',collections.Counter(r['ih'] for r in R if r['k']=='vp'),'dockTop',collections.Counter(r['dockTop'] for r in R if r['k']=='vp'))
fps=[r for r in R if r['k']=='fps' and r['f']>0];
if fps: print('fps avg %.1f'%(sum(r['f'] for r in fps)/len(fps)/2),'slow frames',sum(r['slow'] for r in fps),'worst',max(r['worst'] for r in fps))
print('attrs',collections.Counter((r['a'],r['same']) for r in R if r['k']=='attr').most_common(20))
tx=[r for r in R if r['k']=='textH'];print('textH',len(tx));
for r in tx[:25]: print('   ',r['t'],r['v'],r['from'],'->',r['to'],r['x'])
for r in R:
    if r['k'] in('error',): print(r)
