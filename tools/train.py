import jax,jax.numpy as jnp,optax,numpy as np,gzip,time,json,sys
def im(f): return np.frombuffer(gzip.open(f).read(),np.uint8,offset=16).reshape(-1,28,28)
def lb(f): return np.frombuffer(gzip.open(f).read(),np.uint8,offset=8).astype(np.int32)
X=im('train-images-idx3-ubyte.gz');Y=lb('train-labels-idx1-ubyte.gz');XT=im('t10k-images-idx3-ubyte.gz');YT=lb('t10k-labels-idx1-ubyte.gz')
def crossed(ims,r): # many people, in India too, draw a bar through a 7; MNIST has few of those
    o=ims.copy();g=np.arange(28);yy,xx=np.meshgrid(g,g,indexing='ij')
    for i,m in enumerate(ims):
        y=r.uniform(12,19);row=m[int(y)].astype(float);x=(row*g).sum()/max(row.sum(),1)+r.uniform(-1.5,1.5);t=r.uniform(-.3,.3);l=r.uniform(3,7.5);w=r.uniform(.6,1.3)
        u=(xx-x)*np.cos(t)+(yy-y)*np.sin(t);v=-(xx-x)*np.sin(t)+(yy-y)*np.cos(t)
        bar=np.clip(1.2-np.hypot(np.maximum(np.abs(u)-l,0),v)/w,0,1)*255*r.uniform(.75,1);o[i]=np.maximum(m,bar).astype(np.uint8)
    return o
def norm(a): # the same normalising the page does: crop, fit in 20, centre by mass
    return a
k=jax.random.PRNGKey(0)
def init(k,s): return jax.random.normal(k,s)*np.sqrt(2/np.prod(s[:-1]))
ks=jax.random.split(k,5)
P=dict(a=init(ks[0],(3,3,1,16)),A=jnp.zeros(16),b=init(ks[1],(3,3,16,32)),B=jnp.zeros(32),c=init(ks[2],(3,3,32,32)),C=jnp.zeros(32),d=init(ks[3],(288,64)),D=jnp.zeros(64),e=init(ks[4],(64,10)),E=jnp.zeros(10))
cv=lambda x,w,b:jax.nn.relu(jax.lax.conv_general_dilated(x,w,(1,1),'SAME',dimension_numbers=('NHWC','HWIO','NHWC'))+b)
mp=lambda x:jax.lax.reduce_window(x,-jnp.inf,jax.lax.max,(1,2,2,1),(1,2,2,1),'VALID')
def net(p,x,key=None):
    x=mp(cv(x[...,None],p['a'],p['A']));x=mp(cv(x,p['b'],p['B']));x=mp(cv(x,p['c'],p['C']));x=x.reshape(len(x),-1)
    if key is not None: x=x*jax.random.bernoulli(key,.75,x.shape)/.75
    x=jax.nn.relu(x@p['d']+p['D'])
    return x@p['e']+p['E']
def aug(key,x):
    n=len(x);K=jax.random.split(key,7);u=lambda k,a:jax.random.uniform(k,(n,),minval=-a,maxval=a)
    th=u(K[0],.26);sx=1+u(K[1],.16);sy=1+u(K[2],.16);sh=u(K[3],.25);tx=u(K[4],2.);ty=u(K[5],2.)
    g=jnp.arange(28)-13.5;yy,xx=jnp.meshgrid(g,g,indexing='ij')
    def one(im,th,sx,sy,sh,tx,ty,k):
        c,s=jnp.cos(th),jnp.sin(th);xs=(c*xx+s*yy)*sx+sh*yy+tx+13.5;ys=(-s*xx+c*yy)*sy+ty+13.5
        o=jax.scipy.ndimage.map_coordinates(im,[ys,xs],order=1)
        ks=jax.random.split(k,4)
        thick=jax.lax.reduce_window(o,-jnp.inf,jax.lax.max,(3,3),(1,1),'SAME');blur=jax.lax.reduce_window(o,0.,jax.lax.add,(3,3),(1,1),'SAME')/9
        m=jax.random.uniform(ks[0]);o=jnp.where(m<.2,(thick+o)/2,jnp.where(m<.45,jnp.clip(blur*1.5,0,1),jnp.where(m<.6,jnp.clip(o*1.8-.7,0,1),o)))
        o=jnp.clip(o*jax.random.uniform(ks[1],minval=.7,maxval=1.3)+jax.random.normal(ks[2],o.shape)*.05*jax.random.uniform(ks[3]),0,1);return o
    return jax.vmap(one)(x,th,sx,sy,sh,tx,ty,jax.random.split(K[6],n))
N=int(sys.argv[1]);bs=128;steps=N*60000//bs
opt=optax.adamw(optax.cosine_onecycle_schedule(steps,4e-3),weight_decay=1e-4);S=opt.init(P)
@jax.jit
def step(P,S,x,y,k):
    a,b=jax.random.split(k);x=aug(a,x.astype(jnp.float32)/255)
    l,g=jax.value_and_grad(lambda p:optax.softmax_cross_entropy_with_integer_labels(net(p,x,b),y).mean())(P)
    u,S=opt.update(g,S,P);return optax.apply_updates(P,u),S,l
ev=jax.jit(lambda p,x:net(p,x.astype(jnp.float32)/255).argmax(1))
r=np.random.RandomState(0);t=time.time();i=0
for e in range(N):
    XE=X.copy();w=np.where((Y==7)&(r.rand(60000)<.5))[0];XE[w]=crossed(X[w],r)
    o=r.permutation(60000)
    for j in range(60000//bs):
        q=o[j*bs:j*bs+bs];P,S,l=step(P,S,XE[q],Y[q],jax.random.fold_in(k,i));i+=1
    print(e,float(l),(np.array(ev(P,XT))==YT).mean(),round(time.time()-t),flush=True)
w7=np.where(YT==7)[0];print('crossed 7s read as 7:',(np.array(ev(P,crossed(XT[w7],np.random.RandomState(1))))==7).mean(),flush=True)
np.savez('net.npz',**P)
