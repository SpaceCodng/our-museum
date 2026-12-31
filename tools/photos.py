# Resizes, crops and strips metadata (incl. GPS) from the photos -> assets/photos.json (base64)
# Photos in the sub-folders 01 to 12 go behind that month's door in the 2027 room (up to 7 each)
import sys,os,io,json,base64
from PIL import Image,ImageOps
src=sys.argv[1]
# file, crop(l,t,r,b fractions)
C={'20261122_230236':(0,.15,1,.86),'20261122_230346':(0,.24,1,.95),'20261122_230400':(0,.17,1,.88),'20261122_230404':(0,.17,1,.88),
'IMG-20261123-WA0009':(0,.16,1,.87),'20261128_011337':(0,.27,1,1),'Screenshot_20261108_130339_Instagram':(0,.006,1,.994)}
out={}
files=[(f,0) for f in sorted(os.listdir(src))]+[(os.path.join(d,f),int(d)) for d in (f'{m:02}' for m in range(1,13)) if os.path.isdir(os.path.join(src,d)) for f in sorted(os.listdir(os.path.join(src,d)))]
for f,m in files:
    k,e=os.path.splitext(f)
    k=k.replace(os.sep,'-')
    if e.lower() not in('.jpg','.jpeg','.png'):continue
    im=ImageOps.exif_transpose(Image.open(os.path.join(src,f))).convert('RGB')
    if k in C:
        l,t,r,b=C[k];w,h=im.size;im=im.crop((int(l*w),int(t*h),int(r*w),int(b*h)))
    im.thumbnail((1280,1280),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'JPEG',quality=84,optimize=True,progressive=True)
    if m and sum(p.get('m')==m for p in out.values())>=7:print('month',m,'is full, left out',f);continue
    out[k]={**({'m':m} if m else {}),'w':im.width,'h':im.height,'src':'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()}
json.dump(out,open('assets/photos.json','w'))
print(len(out),'photos',os.path.getsize('assets/photos.json')//1024,'KB')
