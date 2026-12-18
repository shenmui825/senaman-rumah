import sys,json,re,numpy as np
raw,txt,lines_json,part,out=sys.argv[1:6];part=int(part)
x=np.fromfile(raw,'<f4')
db=20*np.log10(np.array([np.sqrt((x[i:i+441]**2).mean()) for i in range(0,len(x)-441,441)])+1e-7)
on=db>-42;segs=[];i=0
while i<len(on):
    if on[i]:
        j=i
        while j<len(on) and on[j:j+12].any(): j+=1
        segs.append((i/100,j/100));i=j
    i+=1
segs=[s for s in segs if s[1]-s[0]>.08]
say=[l.split(' <break')[0].strip() for l in open(txt,encoding='utf8').read().split('\n') if l.strip()]
keys=json.load(open(lines_json,encoding='utf8'))[part-1]
syl=[len(re.findall(r'[aeiouy]+',s.lower())) for s in say]
N,M=len(say),len(segs)
def cost(i,a,b,rate):  # line i covers segs a..b-1
    d=segs[b-1][1]-segs[a][0];inner=sum(segs[k+1][0]-segs[k][1] for k in range(a,b-1))
    gaps=[segs[k+1][0]-segs[k][1] for k in range(a,b-1)]
    comma=say[i].count(',')
    return np.log(d/(syl[i]*rate))**2 + sum(3*g for g in gaps) + (0 if b-a-1<=comma else 1.5*(b-a-1-comma))
def solve(rate):
    INF=1e9;D=np.full((N+1,M+1),INF);P={};D[0][0]=0
    for i in range(N):
        for a in range(M):
            if D[i][a]>=INF: continue
            for b in range(a+1,min(M,a+4)+1):
                c=D[i][a]+cost(i,a,b,rate)
                if c<D[i+1][b]: D[i+1][b]=c;P[(i+1,b)]=a
    b=M;res=[]
    for i in range(N,0,-1): a=P[(i,b)];res.append((a,b));b=a
    return D[N][M],res[::-1]
rate=sum(s[1]-s[0] for s in segs)/sum(syl)
for _ in range(3):
    c,res=solve(rate);rate=np.median([(segs[b-1][1]-segs[a][0])/syl[i] for i,(a,b) in enumerate(res)])
print('segments',M,'lines',N,'cost',round(c,2))
for i,(a,b) in enumerate(res):
    if b-a>1: print(' joined',i+1,say[i],'pieces',b-a)
dur=[segs[b-1][1]-segs[a][0] for a,b in res];print('correlation',round(np.corrcoef(dur,syl)[0,1],3))
json.dump({'part':part,'clips':[[keys[i],round(max(0,segs[a][0]-.05),3),round(segs[b-1][1]-segs[a][0]+.1,3)] for i,(a,b) in enumerate(res)]},open(out,'w',encoding='utf8'),ensure_ascii=False)
