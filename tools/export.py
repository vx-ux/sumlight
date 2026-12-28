import numpy as np,base64,json
z=np.load('net.npz');raw=b'';parts=[]
for k in 'aAbBcCdDeE':
    v=z[k].astype(np.float32).ravel();s=float(np.abs(v).max()/127);raw+=np.clip(np.round(v/s),-127,127).astype(np.int8).tobytes();parts.append([k,int(v.size),s])
open('/root/v3/src/digits.json','w').write(json.dumps(dict(w=base64.b64encode(raw).decode(),parts=parts)))
print(len(raw))
