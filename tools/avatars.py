# Sculpts the two characters as signed-distance fields, meshes them (surface nets),
# computes skin weights and writes assets/avatars.json
import numpy as np, json, base64, sys
from concurrent.futures import ProcessPoolExecutor
A=lambda *v:np.array(v,float)
def ln(p):return np.sqrt((p*p).sum(-1))
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def rc(p,a,b,ra,rb,s=(1,1,1)):
    s=A(*s);p=p/s;a=A(*a)/s;b=A(*b)/s;ab=b-a
    t=np.clip(((p-a)@ab)/max(ab@ab,1e-9),0,1)
    return (ln(p-a-t[...,None]*ab)-(ra+(rb-ra)*t))*s.min()
def ell(p,c,r):
    q=p-A(*c);r=A(*r);k0=ln(q/r);k1=ln(q/(r*r))+1e-9
    return k0*(k0-1)/k1
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mx(p):q=p.copy();q[...,0]=np.abs(q[...,0]);return q
D=A(.70711,-.70711,0);N=A(-.70711,-.70711,0);W=A(0,0,1)

def skel(f):
    J={}
    if f:
        J.update(pelvis=(0,.87,0),spine=(0,.98,0),chest=(0,1.12,0),neck=(0,1.335,-.01),head=(0,1.405,-.005))
        sh,ua,fa=A(.15,1.29,-.01),.245,.225;hip,kn,an=(.085,.84,0),(.08,.46,.012),(.075,.085,-.012)
    else:
        J.update(pelvis=(0,.93,0),spine=(0,1.05,0),chest=(0,1.2,0),neck=(0,1.46,-.012),head=(0,1.54,-.005))
        sh,ua,fa=A(.172,1.39,-.01),.275,.25;hip,kn,an=(.095,.9,0),(.1,.49,.012),(.1,.09,-.02)
    for s,n in((1,'L'),(-1,'R')):
        m=A(s,1,1)
        J['armU'+n]=sh*m;J['armF'+n]=(sh+D*ua)*m;J['hand'+n]=(sh+D*(ua+fa))*m
        J['legU'+n]=A(*hip)*m;J['legL'+n]=A(*kn)*m;J['foot'+n]=A(*an)*m
    return {k:[float(x) for x in v] for k,v in J.items()}
ORDER=['pelvis','spine','chest','neck','head','armUL','armFL','handL','armUR','armFR','handR','legUL','legLL','footL','legUR','legLR','footR']
PAR=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15]
HEAD={0:(A(0,1.632,0),1.14),1:(A(0,1.497,0),1.12)}

def head(p,f):
    o,s=HEAD[f];q=mx((p-o)/s)
    d=ell(q,(0,.02,-.012),(.078,.092,.096))
    d=smin(d,ell(q,(0,-.045,.018),(.057,.066,.066) if f else (.063,.07,.068)),.035)
    d=smin(d,ln(q-A(0,-.096,.052))-(.012 if f else .02),.04)
    d=smin(d,ln(q-A(.034,-.034,.05))-.028,.03)
    d=smin(d,rc(q,(0,.004,.083),(0,-.027,.0965),.005,.0095 if f else .012),.013)
    d=smin(d,ell(q,(.0115,-.028,.088),(.006,.005,.007)),.008)
    d=smin(d,ell(q,(0,-.063,.077),(.02,.0075,.008)),.012)
    d=smin(d,ell(q,(.079,-.014,-.006),(.009,.027,.016)),.008)
    d=d*s
    n=skel(f);nk=n['neck']
    return smin(d,rc(p,(0,nk[1]-.03,-.014),(0,nk[1]+.09,-.006),.043 if f else .055,.041 if f else .054),.02)
def hand(p,f):
    k=.84 if f else 1.;w=A(*skel(f)['handL']);q=mx(p)-w
    q=np.stack([q@D,q@N,q@W],-1)/k   # along, palm, width(thumb +)
    d=rc(q,(-.03,0,0),(.02,0,0),.021,.022,(1,1,1.1))
    d=smin(d,ell(q,(.048,0,0),(.046,.0155,.037)),.02)
    for o,l in((-.0265,.05),(-.009,.066),(.009,.07),(.0265,.062)):
        a=A(.078,0,o);b=a+A(l*.55,.006,o*.08);c=b+A(l*.45,.014,0)
        d=smin(d,np.minimum(rc(q,a,b,.0092,.0085),rc(q,b,c,.0085,.0068)),.005)
    d=smin(d,rc(q,(.018,.004,.028),(.052,.012,.05),.0125,.0105),.012)
    d=smin(d,rc(q,(.052,.012,.05),(.078,.016,.054),.0105,.0075),.004)
    return d*k
def torsoF(p):
    d=rc(p,(0,1.215,0),(0,1.05,0),.128,.106,(1,1,.72))
    d=smin(d,rc(mx(p),(0,1.285,-.01),(.135,1.285,-.01),.05,.038),.05)
    d=smin(d,ell(mx(p),(.055,1.185,.055),(.054,.056,.05)),.04)
    return smin(d,rc(p,(0,1.27,-.012),(0,1.36,-.012),.05,.043),.035)
def skinF(p):
    J=skel(1);q=mx(p)
    d=np.maximum(torsoF(p)+.005,1.1-p[...,1])
    a=rc(q,J['armUL'],J['armFL'],.037,.031);a=smin(a,rc(q,J['armFL'],J['handL'],.031,.0225),.012)
    return smin(d,a,.03)
def dressF(p):
    x,y,z=p[...,0],p[...,1],p[...,2]
    b=torsoF(p)-.007
    top=1.243+.012*np.cos(np.clip(np.abs(x)-.052,-.06,.06)*52)+.12*np.maximum(np.abs(x)-.085,0)
    bod=smax(b,y-top,.004)
    st=np.maximum(np.maximum(b-.001,np.abs(np.abs(x)-.092)-.013),1.2-y)
    bod=np.minimum(bod,st)
    th=np.arctan2(x,z/.86);rho=np.sqrt(x*x+(z/.86)**2)
    t=np.clip((1.04-y)/.94,0,1)
    R=.104+.062*ss(1.06,.86,y)+.115*np.clip((.92-y)/.8,0,1)**1.15
    R=R*(1+t*t*(.055*np.sin(9*th+.6)+.03*np.sin(14*th+2*y)))
    sk=smax((rho-R)*.88,np.maximum(y-1.08,.085-y),.006)
    d=smin(bod,sk,.035)
    # waist seam
    return d+.004*np.exp(-((y-1.052)/.008)**2)
def topM(p):
    J=skel(0);q=mx(p);y=p[...,1]
    d=rc(p,(0,1.28,-.004),(0,.96,0),.15,.156,(1,1,.74))
    d=smin(d,rc(p,(0,1.0,0),(0,.84,0),.128,.153,(1.27,1,.86)),.06)
    d=smin(d,rc(q,(0,1.405,-.012),(.145,1.385,-.012),.064,.047),.05);d=smin(d,rc(p,(0,1.38,-.012),(0,1.47,-.01),.078,.064),.03)
    a=rc(q,J['armUL'],J['armFL'],.055,.052);w=A(*J['handL'])-D*.012
    a=smin(a,rc(q,J['armFL'],w,.052,.046),.02)
    al=(q-A(*J['armFL']))@D
    a=a+.0035*np.sin(al*62)*np.exp(-(al/.07)**2)
    a=smax(a,(q-w)@D-.0,.008)
    cu=np.maximum(rc(q,w-D*.045,w,.042,.041)-.004,np.abs((q-(w-D*.022))@D)-.026)
    d=smin(d,np.minimum(a,cu),.035)
    d=d+.004*np.sin(y*48+p[...,0]*14)*np.exp(-((y-.95)/.05)**2)
    d=smax(d,.87-y,.01)
    h=np.maximum(rc(p,(0,.93,0),(0,.86,0),.1475,.1475,(1.27,1,.86)),np.maximum(.85-y,y-.9))
    d=np.minimum(d,h)
    r=np.sqrt(p[...,0]**2+((p[...,2]+.004))**2);c=1.462+.12*(-p[...,2])
    d=smax(d,.056-r,.01)
    return np.minimum(d,np.sqrt((r-.062)**2+((y-c)*.75)**2)-.0095)
def jeansM(p):
    q=mx(p);y=p[...,1]
    d=ell(p,(0,.93,0),(.143,.115,.106))
    l=rc(q,(.088,.87,0),(.1,.49,.01),.09,.079);l=smin(l,rc(q,(.1,.49,.01),(.103,.1,-.005),.08,.083),.02)
    l=l+.004*np.sin(y*58+p[...,2]*20)*np.exp(-((y-.14)/.07)**2)+.0022*np.sin(y*64+p[...,0]*30)*np.exp(-((y-.47)/.05)**2)*ss(.04,-.04,p[...,2])
    d=smin(d,l,.03)
    return smax(d,.062-y,.006)
def shoe(p,f):
    q=mx(p);y=p[...,1]
    if f:
        d=rc(q,(.075,.04,-.035),(.08,.026,.105),.03,.029);d=smin(d,rc(q,(.075,.04,-.03),(.075,.13,-.012),.03,.032),.02)
    else:
        d=rc(q,(.1,.05,-.05),(.108,.034,.13),.045,.046);d=smin(d,rc(q,(.1,.06,-.03),(.1,.13,-.015),.045,.05),.02)
        sole=np.maximum(rc(q,(.1,.02,-.05),(.108,.02,.13),.051,.052),y-.03);d=np.minimum(d,sole)
    return smax(d,-y,.004)
rng=np.random.default_rng(7)
TUFT=[]
for i in range(120):
    a=rng.uniform(-np.pi,np.pi);el=np.arccos(rng.uniform(.12,1))
    n=A(np.sin(el)*np.sin(a),np.cos(el),np.sin(el)*np.cos(a))
    b=A(0,.026,-.014)+n*A(.078,.092,.097)
    if b[1]<.058+.45*min(b[2],.05)-(.02 if b[2]<0 else 0):continue
    f=np.clip((n[2]+.3)/1.0,0,1);sw=A(-.02+rng.normal(0,.007),.010*f+rng.normal(0,.003),.017*f-.004)
    TUFT.append((b-n*.006,b+n*rng.uniform(.010,.019)*(.35+.95*f)+sw,rng.uniform(.0185,.024)))
def hairM(p):
    o,s=HEAD[0];q=(p-o)/s;x,y,z=q[...,0],q[...,1],q[...,2]
    d=ell(q,(0,.03,-.016),(.0835,.097,.1015))
    line=np.where(z>.02,.026+.52*(z-.02),.026+.95*(z-.02))
    line=np.maximum(line,-.052)+.012*np.exp(-((np.abs(x)-.062)/.014)**2)*(z>0)
    d=smax(d,line-y,.006)
    for a,b,r in TUFT:d=smin(d,rc(q,a,b,r,.006),.0055)
    side=np.exp(-((np.abs(x)-.077)/.012)**2)*np.exp(-((z-.012)/.012)**2)
    return d*s
def chain(p,pts,k=.02,s=(1,1,1)):
    d=None
    for (a,ra),(b,rb) in zip(pts,pts[1:]):
        e=rc(p,a,b,ra,rb,s);d=e if d is None else smin(d,e,k)
    return d
def hairF(p):
    o,s=HEAD[1];q=(p-o)/s
    y0=q[...,1];am=ss(-.02,-.2,y0)
    w=q.copy();w[...,0]+=am*.0085*np.sin(y0*30+q[...,2]*7);w[...,2]+=am*.007*np.cos(y0*27+q[...,0]*12)
    x,y,z=w[...,0],w[...,1],w[...,2];m=mx(w)
    cap=ell(w,(0,.026,-.018),(.09,.101,.106))
    th=np.arctan2(x-.012,z+.03)
    cap=cap+.0021*np.sin(th*21+y*16)
    part=.007*np.exp(-((x-.012)/.0055)**2)*ss(-.03,.03,z)*ss(.05,.09,y);cap=cap+part
    face=ell(q,(.004,-.045,.115),(.0665,.121,.092))
    cap=smax(cap,-face,.012);cap=smax(cap,-.09-y,.03)
    back=chain(w,[((0,.0,-.055),.036),((0,-.12,-.07),.037),((0,-.24,-.108),.038),((0,-.37,-.108),.032),((0,-.45,-.1),.012)],.03,(2.35,1,1))
    back=back+.0032*np.sin(x*118+y*18)
    fr=chain(m,[((.066,.05,.016),.021),((.079,-.045,.014),.024),((.087,-.14,.026),.026),((.084,-.21,.06),.025),((.079,-.29,.084),.021),((.075,-.375,.09),.013),((.073,-.43,.088),.004)],.025,(1,1,.85))
    fr=fr+.0026*np.sin((x+z*.8)*135+y*20)
    d=smin(smin(cap,back,.03),fr,.018)
    d=smax(d,-(ell(q,(0,-.045,.1),(.058,.088,.075))),.006)
    return d*s

def nets(fn,lo,hi,h):
    lo=A(*lo);n=np.ceil((A(*hi)-lo)/h).astype(int)+1
    g=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1)
    F=np.concatenate([fn(c) for c in np.array_split(g,max(1,n[0]//12),axis=0)],0);S=F<0
    c=np.zeros(n-1,int);off=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
    sl=lambda o:tuple(slice(o[a],n[a]-1+o[a]) for a in range(3))
    for o in off:c+=S[sl(o)]
    act=(c>0)&(c<8);idx=-np.ones(n-1,int);idx[act]=np.arange(act.sum());C=np.argwhere(act)
    acc=np.zeros((len(C),3));cnt=np.zeros(len(C))
    for a in off:
        for ax in range(3):
            if a[ax]:continue
            b=list(a);b[ax]=1
            fa=F[tuple((C+a).T)];fb=F[tuple((C+b).T)];x=(fa<0)!=(fb<0)
            t=np.where(x,fa/np.where(x,fa-fb,1),0);q=np.tile(A(*a),(len(C),1));q[:,ax]=t
            acc+=q*x[:,None];cnt+=x
    V=lo+(C+acc/cnt[:,None])*h;T=[]
    for ax in range(3):
        u,v=(ax+1)%3,(ax+2)%3
        s0=[slice(1,-1)]*3;s0[ax]=slice(0,n[ax]-1);s1=list(s0);s1[ax]=slice(1,n[ax])
        a,b=S[tuple(s0)],S[tuple(s1)];E=np.argwhere(a!=b);fl=a[tuple(E.T)]
        E=E+1;E[:,ax]-=1
        def cell(du,dv):
            e=E.copy();e[:,u]-=du;e[:,v]-=dv;return idx[tuple(e.T)]
        q=np.stack([cell(1,1),cell(0,1),cell(0,0),cell(1,0)],1);q[~fl]=q[~fl][:,::-1]
        T+=[q[:,[0,1,2]],q[:,[0,2,3]]]
    T=np.concatenate(T)
    def grad(V,e=.0012):
        return np.stack([fn(V+np.eye(3)[i]*e)-fn(V-np.eye(3)[i]*e) for i in range(3)],-1)/(2*e)
    for _ in range(2):
        G=grad(V);g2=np.maximum((G*G).sum(-1),.15);st=(fn(V)/g2)[:,None]*G
        l=np.maximum(ln(st)/(h*.45),1);V=V-st/l[:,None]
    G=grad(V,.002);Nn=G/np.maximum(ln(G),1e-6)[:,None]
    return V,Nn,T
def seg(p,a,b):
    a,b=A(*a),A(*b);ab=b-a;t=np.clip(((p-a)@ab)/max(ab@ab,1e-9),0,1);return ln(p-a-t[:,None]*ab)
def weights(V,f,kind):
    J=skel(f);n=len(V);Wt=np.zeros((n,17));I=ORDER.index;y=V[:,1];x=V[:,0]
    def soft(names,s):
        ends=dict(pelvis=(J['pelvis'],J['spine']),spine=(J['spine'],J['chest']),chest=(J['chest'],J['neck']),neck=(J['neck'],J['head']),
          head=(J['head'],(0,J['head'][1]+.2,0)))
        for c in 'LR':
            ends['armU'+c]=(J['armU'+c],J['armF'+c]);ends['armF'+c]=(J['armF'+c],J['hand'+c]);h=A(*J['hand'+c]);ends['hand'+c]=(h,h+A(D[0]*(1 if c=='L' else -1),D[1],0)*.15)
            ends['legU'+c]=(J['legU'+c],J['legL'+c]);ends['legL'+c]=(J['legL'+c],J['foot'+c])
        ds=np.stack([seg(V,*ends[k]) for k in names],1);w=np.exp(-(ds-ds.min(1,keepdims=True))/s)
        w/=w.sum(1,keepdims=True)
        for i,k in enumerate(names):Wt[:,I(k)]+=w[:,i]
    if kind=='head':
        t=ss(J['head'][1]-.035,J['head'][1]+.02,y);Wt[:,4]=t;Wt[:,3]=1-t
    elif kind=='hair':
        if f:
            cy=HEAD[1][0][1];t=ss(cy-.33,cy-.1,y);Wt[:,4]=t;Wt[:,2]=1-t
        else:Wt[:,4]=1
    elif kind=='shoe':
        l=x>0;Wt[l,I('footL')]=1;Wt[~l,I('footR')]=1
    elif kind=='hand' :
        for c,m in(('L',x>0),('R',x<=0)):
            h=A(*J['hand'+c]);dd=A(D[0]*(1 if c=='L' else -1),D[1],0);t=ss(-.025,.02,(V-h)@dd)
            Wt[m,I('hand'+c)]=t[m];Wt[m,I('armF'+c)]=1-t[m]
    elif kind=='upper':
        soft(['pelvis','spine','chest','neck','armUL','armFL','armUR','armFR'],.022)
        # arms never pull the opposite side / the lower torso
        k=ss(J['chest'][1]-.02,J['chest'][1]+.1,y)
        for c in 'LR':
            i=I('armU'+c);inn=(np.abs(x)<abs(J['armU'+c][0])*.98);r=np.where(inn,Wt[:,i]*(1-k),0);Wt[:,i]-=r;Wt[:,2]+=r
    elif kind=='jeans':
        soft(['pelvis','legUL','legLL','legUR','legLR'],.02)
        for c,s in(('L',1),('R',-1)):
            bad=(x*s<0)
            for b in('legU','legL'):
                r=np.where(bad&(y<J['legUL'][1]-.03),Wt[:,I(b+c)],0);Wt[:,I(b+c)]-=r
        t=ss(J['pelvis'][1]-.07,J['pelvis'][1]+.03,y);Wt*=(1-t)[:,None];Wt[:,0]+=t
    elif kind=='dress':
        soft(['pelvis','spine','chest'],.03)
        hy=J['legUL'][1];leg=ss(hy+.03,hy-.2,y);Wt*=(1-leg)[:,None]
        r=ss(-.09,.09,x);kn=ss(J['legLL'][1]+.09,J['legLL'][1]-.09,y)
        Wt[:,I('legUL')]+=leg*r*(1-kn);Wt[:,I('legLL')]+=leg*r*kn;Wt[:,I('legUR')]+=leg*(1-r)*(1-kn);Wt[:,I('legLR')]+=leg*(1-r)*kn
    i=np.argsort(-Wt,1)[:,:4];w=np.take_along_axis(Wt,i,1);w=np.maximum(w,0);w/=w.sum(1,keepdims=True)
    q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1);return i.astype(np.uint8),q.astype(np.uint8)
JOBS=[]
for f in(0,1):
    o,s=HEAD[f];ny=skel(f)['neck'][1]
    hd=((-.115,ny-.04,-.13),(.115,o[1]+.15,.145))
    J=skel(f);h=J['handL'];c='F' if f else 'M'
    JOBS+=[(c,'head',f,*hd,.0052)]
    for sgn in(1,-1):
        xs=sorted([sgn*(h[0]-.05),sgn*(h[0]+.17)]);JOBS+=[(c,'hand',f,(xs[0],h[1]-.19,-.07),(xs[1],h[1]+.05,.08),.0045)]
JOBS+=[('M','hair',0,(-.15,1.5,-.17),(.15,1.86,.16),.0055),('M','upper',0,(-.6,.83,-.16),(.6,1.52,.16),.0098),('M','jeans',0,(-.2,.04,-.14),(.2,1.07,.14),.0104),('M','shoe',0,(-.18,-.01,-.13),(.18,.2,.21),.0066),
('F','hair',1,(-.18,.94,-.2),(.18,1.65,.16),.0066),('F','skin',1,(-.52,.92,-.13),(.52,1.4,.13),.0072),('F','dress',1,(-.36,.06,-.32),(.36,1.36,.32),.0108),('F','shoe',1,(-.13,-.01,-.1),(.13,.18,.16),.006)]
FN=dict(head=head,hand=hand,shoe=shoe)
def run(j):
    c,k,f,lo,hi,h=j
    fn={'hair':hairF if f else hairM,'upper':topM,'jeans':jeansM,'skin':skinF,'dress':dressF}.get(k) or (lambda p:FN[k](p,f))
    V,Nn,T=nets(fn,lo,hi,h);si,sw=weights(V,f,'upper' if k=='skin' else k);return c,k,V,Nn,T,si,sw
if __name__=='__main__':
    with ProcessPoolExecutor(6) as ex:R=list(ex.map(run,JOBS))
    out={}
    b=lambda a:base64.b64encode(a.tobytes()).decode()
    for f,c in((0,'M'),(1,'F')):
        J=skel(f);o,s=HEAD[f];out[c]={'order':ORDER,'parents':PAR,'joints':[J[k] for k in ORDER],'head':[*o.tolist(),s],'parts':{}}
        for k in dict.fromkeys(r[1] for r in R if r[0]==c):
            rs=[r for r in R if r[0]==c and r[1]==k];base=0;Ts=[]
            for r in rs:Ts.append(r[4]+base);base+=len(r[2])
            V=np.concatenate([r[2] for r in rs]);Nn=np.concatenate([r[3] for r in rs]);T=np.concatenate(Ts);assert len(V)<65536
            out[c]['parts'][k]={'n':len(V),'p':b(np.round(V/2*32767).astype('<i2')),'nm':b(np.round(np.nan_to_num(Nn)*127).astype('i1')),'si':b(np.concatenate([r[5] for r in rs])),'sw':b(np.concatenate([r[6] for r in rs])),'ix':b(T.astype('<u2'))}
            print(c,k,len(V),len(T))
    json.dump(out,open('assets/avatars.json','w'))
