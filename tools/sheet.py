import sys,glob;from PIL import Image
d,c=sys.argv[1],int(sys.argv[2]);w=int(sys.argv[3]) if len(sys.argv)>3 else 1500//c
im=[Image.open(x).convert('RGB') for x in sorted(glob.glob(d+'/p*.png'))];h=round(w*im[0].height/im[0].width);o=Image.new('RGB',(w*c,h*((len(im)+c-1)//c)))
for i,x in enumerate(im):o.paste(x.resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
o.save(d+'/sheet.png')
