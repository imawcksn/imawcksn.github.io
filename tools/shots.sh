#!/bin/sh
# usage: tools/shots.sh outdir json cols [w h]
npx esbuild src/alley.js --bundle --format=esm --outfile=js/lab.js --target=es2020 --log-level=warning
rm -f "$1"/lab*.png; mkdir -p "$1"
timeout 110 node tools/lab.mjs "$1" "$2" $4 $5 | grep -v X3595 | grep -v 404
python - "$1" "$3" <<'P'
import sys,glob;from PIL import Image
d=sys.argv[1];c=int(sys.argv[2]);f=sorted(glob.glob(d+'/lab*.png'));im=[Image.open(x).convert('RGB') for x in f];w=1440//c;h=round(w*im[0].height/im[0].width)
o=Image.new('RGB',(1440,h*((len(im)+c-1)//c)))
for i,x in enumerate(im):o.paste(x.resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
o.save(d+'/sheet.png')
P
