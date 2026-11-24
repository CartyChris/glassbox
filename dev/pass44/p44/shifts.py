import json,sys,collections
f=sys.argv[1];R=[]
for l in open(f):
    try:R.append(json.loads(l))
    except: pass
sid=[r['s'] for r in R if r['k']=='boot'][-1];R=[r for r in R if r['s']==sid]
S=[r for r in R if r['k']=='shift'];late=[r for r in S if r['since']>250]
print('done',[r['n'] for r in R if r['k']=='allDone'],'shifts',len(S),'after 250ms',len(late),'px',sum(r['d'] for r in late))
c=collections.Counter(r['v'] for r in late);print(c.most_common(40))
for r in late[:int(sys.argv[2]) if len(sys.argv)>2 else 60]: print(r['v'],r['since'],r['d'],r['who'])
print(collections.Counter(r['k'] for r in R))
