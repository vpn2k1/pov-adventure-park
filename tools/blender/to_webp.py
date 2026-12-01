"""PNG (docs/art/render) -> WebP (assets/art). Chạy: python3 tools/blender/to_webp.py"""
import os
from PIL import Image
root=os.path.join(os.path.dirname(__file__),'..','..');src=os.path.join(root,'docs','art','render');dst=os.path.join(root,'assets','art');os.makedirs(dst,exist_ok=True)
for f in sorted(os.listdir(src)):
    if f.endswith('.png'):
        out=os.path.join(dst,f[:-4]+'.webp');Image.open(os.path.join(src,f)).convert('RGB').save(out,'WEBP',quality=82,method=6);print(out,os.path.getsize(out)//1024,'KB')
