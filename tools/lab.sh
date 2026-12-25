#!/bin/sh
# build the lab bundle, take pictures and lay them on sheets: tools/lab.sh <out dir> '<json list of camera states>' [w h cols]
npx esbuild src/world.js src/yard.js --bundle --splitting --format=esm --outdir=js/lab --target=es2020 --log-level=error && node tools/lab.mjs "$1" "$2" "$3" "$4" && python -X utf8 -c "
import sys,json;from PIL import Image
S,n,c=sys.argv[1],len(json.loads(sys.argv[2])),int(sys.argv[3]);im=[Image.open(f'{S}/lab{i}.png').convert('RGB') for i in range(n)];w=1600//c;h=round(w*im[0].height/im[0].width);W=Image.new('RGB',(w*c,h*((n+c-1)//c)))
for i,x in enumerate(im):W.paste(x.resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
W.save(S+'/sheet.png')" "$1" "$2" "${5:-2}"
