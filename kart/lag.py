"""Gjør OpenStreetMap-data om til site/kartdata.js. Koordinater i modellens akser (meter), origo midt i bygget."""
import json,math
P=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
la0,lo0=63.39706,10.39546; kx=111320*math.cos(math.radians(la0)); ky=111132
B=math.radians(17.1); OE,ON=-11.8,4.8      # byggets dreining og midtpunkt, lest av mot omrisset på kartet
def m(lat,lon):
    E=(lon-lo0)*kx-OE; N=(lat-la0)*ky-ON; return (E*math.cos(B)-N*math.sin(B), -(E*math.sin(B)+N*math.cos(B)))   # x, z
L=lambda f: json.load(open(P+f+'.json'))['elements']
G=lambda e:[m(p['lat'],p['lon']) for p in e['geometry']]
def dp(p,t):
    if len(p)<3: return p
    (ax,ay),(bx,by)=p[0],p[-1]; d=math.hypot(bx-ax,by-ay); best=(0,0)
    for i in range(1,len(p)-1):
        x,y=p[i]; h=abs((bx-ax)*(ay-y)-(ax-x)*(by-ay))/d if d>1e-6 else math.hypot(x-ax,y-ay)
        h/=min(1,.18+math.hypot(x,y)/3800)   # finere nær Sluppen, der man ser det på nært hold
        if h>best[0]: best=(h,i)
    return dp(p[:best[1]+1],t)[:-1]+dp(p[best[1]:],t) if best[0]>t else [p[0],p[-1]]
def join(ways):
    ways=[w[:] for w in ways]; out=[]; k=lambda q:(round(q[0],1),round(q[1],1))
    while ways:
        c=ways.pop(); ch=True
        while ch and k(c[0])!=k(c[-1]):
            ch=False
            for i,w in enumerate(ways):
                if k(w[0])==k(c[-1]): c=c+w[1:]
                elif k(w[-1])==k(c[0]): c=w[:-1]+c
                elif k(w[-1])==k(c[-1]): c=c+w[::-1][1:]
                elif k(w[0])==k(c[0]): c=w[::-1][:-1]+c
                else: continue
                ways.pop(i); ch=True; break
        out.append(c)
    return out
area=lambda p:sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2
closed=lambda c:math.hypot(c[0][0]-c[-1][0],c[0][1]-c[-1][1])<1
R=9500; near=lambda p:any(math.hypot(*q)<R for q in p)
kyst=join([G(e) for e in L('kyst')]); print('kyst',[(len(c),closed(c),round(area(c))) for c in kyst])
main=[c for c in kyst if not closed(c)]; rings=[c for c in kyst if closed(c) and abs(area(c))>6000 and math.dist(c[0],m(63.45116,10.38262))>600]   # uten Munkholmen
elv=[G(e) for e in L('elvflate')]; rel=join([G(e) for e in L('elvrel')]); print('elv',[(len(c),closed(c),round(area(c))) for c in elv+rel])
fj=max(main,key=len); n=(-math.sin(B),-math.cos(B)); far=14000
if True: # lukk fjorden mot nord
    a,b=fj[0],fj[-1]; fjord=[(a[0]+n[0]*far,a[1]+n[1]*far)]+fj+[(b[0]+n[0]*far,b[1]+n[1]*far)]
w1=[fjord]+rings; w2=[c for c in elv+rel if abs(area(c))>3000]
S=lambda ps,t:[[(round(x),round(y)) for x,y in dp(p[:-1] if closed(p) else p,t)] for p in ps]
def dpc(p,t): # lukket ring: del i to før forenkling
    p=p[:-1] if closed(p) else p; h=len(p)//2; return [(round(x),round(y)) for x,y in dp(p[:h+1],t)[:-1]+dp(p[h:]+[p[0]],t)[:-1]]
W=[[dpc(p,10) for p in w1],[dpc(p,7) for p in w2]]; kystlinje=[[(round(x),round(y)) for x,y in dp(c,10)] for c in main if near(c)]+[dpc(p,8)+[dpc(p,8)[0]] for p in rings]
def veier(t,tol,minlen=0):
    js=join([G(e) for e in L('vei') if (e['tags'].get('highway') or 'rail') in t]); r=[]
    for c in js:
        if not near(c) or sum(math.dist(c[i],c[i+1]) for i in range(len(c)-1))<minlen: continue
        r.append([(round(x),round(y)) for x,y in dp(c,tol)])
    return r
V=[veier(('trunk','motorway'),6,160),veier(('primary',),6,160),veier(('secondary',),8,420),veier(('rail',),7,500)]
for n_,v in zip(('E6/riksvei','hovedvei','vei','bane'),V): print(n_,len(v),sum(map(len,v)))
print('vann',[[len(p) for p in g] for g in W])
def enc(p): # første punkt, så forskjeller
    o=[*p[0]]; 
    for i in range(1,len(p)): o+=[p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]]
    return o
ST={'Trondheim Spektrum':(63.42756,10.37658),'Studentersamfundet':(63.42240,10.39570),'NTNU Gløshaugen':(63.41931,10.40210),'Teknostallen':(63.41523,10.39541),'Teknologihallen':(63.40890,10.40600)}   # Teknologihallen: omtrentlig, midt på NTNU Valgrinda
steder={k:[round(v) for v in m(*c)] for k,c in ST.items()}; print(steder,{k:round(math.hypot(*v)) for k,v in steder.items()})
def poly(s): # Googles kodede linjer, som Entur bruker
    o=[];i=la=lo=0
    while i<len(s):
        for k in (0,1):
            v=b=0
            while True:
                c=ord(s[i])-63; i+=1; v|=(c&31)<<b; b+=5
                if c<32: break
            d=~(v>>1) if v&1 else v>>1
            if k: lo+=d
            else: la+=d
        o.append((la/1e5,lo/1e5))
    return o
bu=json.load(open(P+'buss.json')); rute=[(round(x),round(y)) for x,y in dp([m(*q) for q in poly(bu['buss'])],4)]; gange=[]
for w in bu['gange']: gange+=[m(*q) for q in poly(w)]
gange=[(round(x),round(y)) for x,y in dp(gange,4)]; print('buss',len(rute),'gange',len(gange),rute[0],rute[-1],gange[0],gange[-1])
tider={}
for dep,l,*_ in bu['avganger']: tider.setdefault(l,{}).setdefault(dep[:2],[]).append(dep[3:])
js='''// Forenklet kart over Trondheim, hentet én gang fra OpenStreetMap (14. desember 2026) med kart/lag.py.
// © OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
// Meter i modellens akser, origo midt i bygget. Hver linje er første punkt og så forskjeller. NORTH: hvor mye bygget er dreid fra nord.
export const NORTH = %.4f;
export const water = %s;
export const coast = %s;
export const roads = %s; // E6 og riksveier, hovedveier, andre veier, jernbane
export const places = %s;
// Buss 1 og 2 fra Studentersamfundet til holdeplassen Sluppen, og veien å gå. Rutetider fra Entur for torsdag 11. mars 2027, hentet 14. desember 2026 (NLOD)
export const bus = %s;
export const walk = %s;
export const times = %s; // linje: { time: [minutter] }
export const points = a => { const p = [[a[0], a[1]]]; for (let i = 2; i < a.length; i += 2) p.push([p.at(-1)[0] + a[i], p.at(-1)[1] + a[i + 1]]); return p; };
'''%(B,*(json.dumps(x,separators=(',',':')) for x in ([[enc(p) for p in g] for g in W],[enc(p) for p in kystlinje],[[enc(p) for p in v] for v in V])),json.dumps(steder,ensure_ascii=False),json.dumps(enc(rute),separators=(',',':')),json.dumps(enc(gange),separators=(',',':')),json.dumps(tider,separators=(',',':')))
open(P+'../site/kartdata.js','w').write(js); print(len(js)//1024,'kB')
