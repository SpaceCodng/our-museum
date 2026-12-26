# Resizes, crops and strips metadata (incl. GPS) from the photos -> assets/photos.json (base64)
import sys,os,io,json,base64
from PIL import Image,ImageOps
src=sys.argv[1]
# file, crop(l,t,r,b fractions)
C={'20261122_230236':(0,.15,1,.86),'20261122_230346':(0,.24,1,.95),'20261122_230400':(0,.17,1,.88),'20261122_230404':(0,.17,1,.88),
'IMG-20261123-WA0009':(0,.16,1,.87),'20261128_011337':(0,.27,1,1),'Screenshot_20261108_130339_Instagram':(0,.006,1,.994)}
out={}
for f in sorted(os.listdir(src)):
    k,e=os.path.splitext(f)
    if e.lower() not in('.jpg','.jpeg','.png'):continue
    im=ImageOps.exif_transpose(Image.open(os.path.join(src,f))).convert('RGB')
    if k in C:
        l,t,r,b=C[k];w,h=im.size;im=im.crop((int(l*w),int(t*h),int(r*w),int(b*h)))
    im.thumbnail((1280,1280),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'JPEG',quality=84,optimize=True,progressive=True)
    out[k]={'w':im.width,'h':im.height,'src':'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()}
json.dump(out,open('assets/photos.json','w'))
print(len(out),'photos',os.path.getsize('assets/photos.json')//1024,'KB')
