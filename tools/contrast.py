import sys,json,re,numpy as np;from PIL import Image
d=sys.argv[1];L=lambda a:((np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4))*[.2126,.7152,.0722]).sum(-1);low={};n=0
for i,r in enumerate(json.load(open(d+'/c.json'))):
    im=np.asarray(Image.open(f'{d}/c{i}.png').convert('RGB'))/255
    for t in r:
        b=im[int(t['y']):int(t['y']+t['h'])+1,int(t['x']):int(t['x']+t['w'])+1]
        if not b.size:continue
        col=[float(v) for v in re.findall(r'[\d.]+',t['c'])][:3];c=L(np.array(col)/255);l=L(b);k=(np.maximum(c,l)+.05)/(np.minimum(c,l)+.05);big=t['z']>=24 or(t['z']>=18.66 and t['b']>=700);need=3 if big else 4.5;p=float(np.percentile(k,10));med=float(np.median(k));n+=1
        if p<need:
            key=(t['t']);
            if key not in low or low[key][0]>p:low[key]=(round(p,2),round(med,2),need,i,t['z'])
print(n,'text lines checked,',len(low),'below at the 10th percentile');[print(' ',v,k) for k,v in sorted(low.items(),key=lambda x:x[1])[:40]]
