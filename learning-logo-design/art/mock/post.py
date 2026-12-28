# python3 post.py out-dir game/art/mock   fades the cut shadows at the picture's edge, trims, saves WebP and faces.json
import sys, json, glob, os, numpy as np; from PIL import Image
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True); FULL = {'sign', 'shop', 'tote', 'poster', 'hang', 'emboss', 'foil', 'letters', 'neon', 'seal', 'pin'}; fp = dst + '/faces.json'; F = json.load(open(fp)) if os.path.exists(fp) else {}
for j in sorted(glob.glob(src + '/*.json')):
    n = os.path.basename(j)[:-5]; d = json.load(open(j)); im = np.asarray(Image.open(src + '/' + n + '.png').convert('RGBA')).astype(float); h, w = im.shape[:2]
    if n not in FULL:
        m = int(.13 * min(w, h)); r = lambda k: np.clip(np.minimum(np.arange(k), np.arange(k)[::-1]) / m, 0, 1); s = lambda t: t * t * (3 - 2 * t); fade = np.minimum.outer(s(r(h)), s(r(w)))
        dark = im[..., :3].max(-1) < 30   # the shadow catcher is pure black with alpha
        im[..., 3] = np.where(dark & (im[..., 3] < 235), im[..., 3] * fade, im[..., 3]); im[..., 3][im[..., 3] < 3] = 0
    t = '/tmp/_m.png'; t = os.path.join(src, '_' + n + '.tmp.png'); Image.fromarray(im.clip(0, 255).astype('uint8')).save(t); os.system(f"cwebp -quiet -q 84 -alpha_q 80 '{t}' -o '{dst}/{n}.webp'"); os.remove(t); F[n] = {k: v for k, v in d.items()}; print(n, w, h, os.path.getsize(f'{dst}/{n}.webp') // 1000, 'KB')
json.dump(F, open(fp, 'w'))
