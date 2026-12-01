# Trace the flat-colour moose logo (moose_source.jpg, 1080 px JPEG) into an SVG of polygons and ellipses -> moose_logo.svg
import sys, numpy as np, cv2
im = cv2.imread('moose_source.jpg'); H, W = im.shape[:2]; px = im.reshape(-1, 3).astype(float)
seeds = {'white': (252, 252, 252), 'cream': (212, 236, 244), 'tan': (164, 196, 212), 'noseT': (108, 164, 204), 'noseB': (76, 124, 172), 'dark': (44, 44, 20)}  # BGR
names = list(seeds); S = np.array([seeds[n] for n in names], float)
lab = np.argmin(((px[:, None, :] - S[None]) ** 2).sum(2), 1).reshape(H, W)
col = {}
for i, n in enumerate(names):  # the real flat colour = median of the confident pixels of each region
    m = (lab == i) & (np.abs(im.astype(float) - S[i]).max(2) < 40); b, g, r = np.median(im[m], 0).astype(int); col[n] = '#%02x%02x%02x' % (r, g, b)
k3 = np.ones((3, 3), np.uint8)
def mask(n): m = (lab == names.index(n)).astype(np.uint8) * 255; return cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, k3), cv2.MORPH_CLOSE, k3)
out = []
def polys(n, grow=1, eps=1.0, minA=40):
    m = cv2.dilate(mask(n), k3, iterations=grow)  # a little overlap so no white seams show between shapes
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    for c in cs:
        if cv2.contourArea(c) < minA: continue
        a = cv2.approxPolyDP(c, eps, True).reshape(-1, 2) + .5
        out.append(f'<polygon fill="{col[n]}" points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in a) + '"/>')
for n in ('cream', 'tan', 'noseT', 'noseB'): polys(n)
dark = mask('dark'); cs, _ = cv2.findContours(dark, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
eyes = []
for c in cs:
    if cv2.contourArea(c) < 30: continue
    (cx, cy), (a, b), ang = cv2.fitEllipse(c); out.append(f'<ellipse fill="{col["dark"]}" cx="{cx+.5:.2f}" cy="{cy+.5:.2f}" rx="{a/2+.4:.2f}" ry="{b/2+.4:.2f}" transform="rotate({ang:.1f} {cx+.5:.2f} {cy+.5:.2f})"/>')
    if abs(a - b) < 4: eyes.append((cx, cy, (a + b) / 4))
for cx, cy, r in eyes:  # each round eye has a small light highlight inside it
    yy, xx = np.mgrid[0:H, 0:W]; inside = (xx - cx) ** 2 + (yy - cy) ** 2 < (r * .9) ** 2; light = inside & (im.astype(int).sum(2) > 450)
    ys, xs = np.nonzero(light)
    if len(xs) > 3:
        pts = np.stack([xs, ys], 1).astype(np.float32); (hx, hy), hr = cv2.minEnclosingCircle(pts); hl = np.median(im[ys, xs], 0).astype(int)
        out.append(f'<circle fill="#{hl[2]:02x}{hl[1]:02x}{hl[0]:02x}" cx="{hx+.5:.2f}" cy="{hy+.5:.2f}" r="{hr+.3:.2f}"/>')
print('eyes', [(round(x), round(y), round(r, 1)) for x, y, r in eyes])
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="100%" height="100%" fill="#ffffff"/>' + ''.join(out) + '</svg>'
open('moose_logo.svg', 'w').write(svg); print(len(out), 'shapes', col)
