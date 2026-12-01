import re
old=open('/tmp/old-styles-r3.css').read().split('\n')
base='\n'.join(old[10:415])   # from '*{box-sizing' to before round 2
subs=[('#d8e4f0','var(--line-2)'),('#dce8f3','var(--line-2)'),('#b9c8d8','var(--line-2)'),
('#e9f0f7','var(--line)'),('#eef3f9','var(--line)'),('#e6edf5','var(--line)'),('#e2ebf5','var(--line)'),
('#c3d4e6','var(--on-d)'),('#dbe7f3','var(--on-d)'),('#dce8f4','var(--on-d)'),('#8fa8c0','var(--on-d2)'),
('#ff8f99','var(--red-on-d)'),('#e85a66','var(--red)'),('#2a5f8f','var(--blue)'),('#fff','var(--w)'),('#FFF','var(--w)')]
for a,b in subs: base=base.replace(a,b)
# drop old gradients that are decorative noise
base=base.replace('background:linear-gradient(90deg,var(--red),var(--blue-s));opacity:0','background:var(--blue);opacity:0')
base=base.replace('color:var(--muted)','color:var(--muted-t)')
head='''/* قوافل طبية رسالة – فرع مدينة نصر | Design system v6 (single layer, tokens only) */
/* Latin glyphs use Cairo's own Latin subset (same family, OFL); Arabic uses cairo-ar. */
@font-face{font-family:'Cairo';src:url('cairo-ar.woff2') format('woff2');font-weight:200 1000;font-display:swap;unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F,U+2010-2011,U+204F,U+2E41,U+FE80-FEFC}
@font-face{font-family:'Cairo';src:url('cairo-lat.woff2') format('woff2');font-weight:200 1000;font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@view-transition{navigation:auto}
:root{
  /* brand palette (approved reference) */
  --blue:#1267A5;--blue-d:#0B3154;--blue-s:#3B91C9;
  --red:#D92332;--red-d:#A91E2A;
  --w:#FFFFFF;--off:#F7F9FC;--blue-l:#EAF3F9;--red-l:#FCEEEF;
  --ink:#233548;--muted:#687887;
  /* derived tokens (documented, no new hues) */
  --blue-h:#0E548A;          /* hover of primary blue, 7.9:1 with white */
  --muted-t:#5B6B7A;         /* muted TEXT: >=4.5:1 on white, off-white and light blue */
  --line:#E1EAF2;--line-2:#CFDDEA;   /* hairlines / input borders */
  --on-d:#C9DAEA;--on-d2:#93ABC3;    /* text on dark blue */
  --red-on-d:#FF9AA2;                /* accent word on dark blue */
  --sh:0 6px 24px rgba(11,49,84,.08);--sh-lg:0 18px 48px rgba(11,49,84,.13);
  --r:18px;--r-sm:12px;--container:1180px;
  --t:.28s cubic-bezier(.4,0,.2,1);
  --fw-h1:800;--fw-h2:800;--fw-h3:700;--fw-b:600;
}
'''
open('/tmp/rnc-new/base_part.css','w').write(head+base)
