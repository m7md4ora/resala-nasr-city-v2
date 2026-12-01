# -*- coding: utf-8 -*-
"""Shared layout: head, header, footer, helpers."""
import os

BASE = os.environ.get("SITE_BASE", "https://m7md4ora.github.io/resala-nasr-city-v2/")
if not BASE.endswith("/"):
    BASE += "/"
SITE_NAME = "قوافل طبية رسالة – فرع مدينة نصر"
SLOGAN = "إيد في إيد لإنقاذ حياة مريض"
RIBBON = "نسخة تجريبية للعرض: كل الأرقام والأسماء والصور افتراضية"

NAV = [
    ("index.html", "الرئيسية", "home"),
    ("convoys.html", "قوافلنا", "convoys"),
    ("volunteer.html", "تطوّع معنا", "volunteer"),
    ("donate.html", "تبرع", "donate"),
    ("partners.html", "شراكات", "partners"),
    ("impact.html", "أرقامنا", "impact"),
    ("news.html", "أخبارنا", "news"),
    ("about.html", "عن الفرع", "about"),
]

I = {
    "mark": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',
    "pin": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-5.4-7-11a7 7 0 1 1 14 0c0 5.6-7 11-7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    "cal": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    "check": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    "heart": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 3.7-3.5 6.9-8.5 10.9Z"/></svg>',
    "med": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
    "lab": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v5l-4.8 9.4A2.4 2.4 0 0 0 7.3 21h9.4a2.4 2.4 0 0 0 2.1-3.6L14 8V3"/></svg>',
    "media": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13" r="3.4"/><path d="M9 7l1.4-2.6h3.2L15 7"/></svg>',
    "users": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.9-4.5 5.5-4.5s4.9 1.5 5.5 4.5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.7c2.4.3 4 1.8 4.5 4.3"/></svg>',
    "org": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h4"/></svg>',
    "truck": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7h11v9H2zM13 10h5l3 3v3h-8"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>',
    "doc": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>',
    "phone": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
    "mail": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7.5l9 6 9-6"/></svg>',
    "shield": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg>',
    "hand": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 3.7-3.5 6.9-8.5 10.9Z"/></svg>',
    "menu": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    "x": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    "fb": '<svg viewBox="0 0 24 24"><path d="M14 8.5V7a1 1 0 0 1 1-1h1.5V3H14a4 4 0 0 0-4 4v1.5H8V12h2v9h4v-9h2.2l.8-3.5z"/></svg>',
    "ig": '<svg viewBox="0 0 24 24"><path d="M12 8.6A3.4 3.4 0 1 0 12 15.4 3.4 3.4 0 0 0 12 8.6Zm0-2A5.4 5.4 0 1 1 12 17.4 5.4 5.4 0 0 1 12 6.6Zm6.9-.3a1.26 1.26 0 1 1-2.52 0 1.26 1.26 0 0 1 2.52 0ZM12 4.2c2.5 0 2.8 0 3.8.06a5.2 5.2 0 0 1 1.8.33 3.1 3.1 0 0 1 1.8 1.8c.22.56.3 1.14.33 1.8.05 1 .06 1.3.06 3.8s0 2.8-.06 3.8a5.2 5.2 0 0 1-.33 1.8 3.1 3.1 0 0 1-1.8 1.8c-.56.22-1.14.3-1.8.33-1 .05-1.3.06-3.8.06s-2.8 0-3.8-.06a5.2 5.2 0 0 1-1.8-.33 3.1 3.1 0 0 1-1.8-1.8 5.2 5.2 0 0 1-.33-1.8c-.05-1-.06-1.3-.06-3.8s0-2.8.06-3.8a5.2 5.2 0 0 1 .33-1.8 3.1 3.1 0 0 1 1.8-1.8c.56-.22 1.14-.3 1.8-.33 1-.05 1.3-.06 3.8-.06M12 2.5c-2.6 0-2.9 0-3.9.06a6.9 6.9 0 0 0-2.3.43 4.9 4.9 0 0 0-2.8 2.8 6.9 6.9 0 0 0-.43 2.3C2.5 9.1 2.5 9.4 2.5 12s0 2.9.06 3.9c.08.84.22 1.6.43 2.3a4.9 4.9 0 0 0 2.8 2.8c.72.2 1.47.35 2.3.43 1 .05 1.3.06 3.9.06s2.9 0 3.9-.06a6.9 6.9 0 0 0 2.3-.43 4.9 4.9 0 0 0 2.8-2.8c.2-.72.35-1.47.43-2.3.05-1 .06-1.3.06-3.9s0-2.9-.06-3.9a6.9 6.9 0 0 0-.43-2.3 4.9 4.9 0 0 0-2.8-2.8 6.9 6.9 0 0 0-2.3-.43C14.9 2.5 14.6 2.5 12 2.5Z"/></svg>',
    "yt": '<svg viewBox="0 0 24 24"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.2 4.9 12 4.9 12 4.9s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.9A27.3 27.3 0 0 0 2 12a27.3 27.3 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.9c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.9A27.3 27.3 0 0 0 22 12a27.3 27.3 0 0 0-.4-4.8ZM10 15.2V8.8l5.2 3.2Z"/></svg>',
    "tt": '<svg viewBox="0 0 24 24"><path d="M16.5 3a4.7 4.7 0 0 0 4 4.6v3a7.7 7.7 0 0 1-4-1.2v5.4a5.6 5.6 0 1 1-5.6-5.6c.3 0 .7 0 1 .1v3.1a2.6 2.6 0 1 0 1.6 2.4V3h3Z"/></svg>',
}

DEMO_TAG = '<span class="demo-tag">محتوى تجريبي</span>'
CROSS_SVG = '<svg class="cross" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'


def glyph(name):
    return I[name].replace("<svg ", '<svg class="glyph" stroke="rgba(255,255,255,.92)" ', 1)


def ph(v=1, g="med", tag=True):
    return '<div class="ph v%d">%s%s%s</div>' % (v, glyph(g), CROSS_SVG, DEMO_TAG if tag else "")


def head(title, desc, path, jsonld=""):
    url = BASE + path
    return """<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
<meta name="description" content="%s">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#0B3154">
<link rel="canonical" href="%s">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_AR">
<meta property="og:site_name" content="%s">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:url" content="%s">
<meta property="og:image" content="%sog.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" type="image/png" href="icon-512.png" sizes="512x512">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="preload" href="cairo-ar.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css?v=40">
%s
</head>
<body>
<a class="skip" href="#main">تخطي إلى المحتوى</a>
<div class="ribbon"><b>%s</b><span class="tag">DEMO</span></div>
""" % (title, desc, url, SITE_NAME, title, desc, url, BASE, jsonld, RIBBON)


def header(active):
    links = "".join(
        '<a href="%s"%s>%s</a>' % (href, ' class="active"' if key == active else "", label)
        for href, label, key in NAV)
    mlinks = "".join(
        '<a href="%s"%s>%s</a>' % (href, ' class="active"' if key == active else "", label)
        for href, label, key in NAV + [("gallery.html", "معرض الصور", "gallery")])
    return """<header class="site">
  <div class="container nav">
    <a class="brand" href="index.html" aria-label="%s">
      <span class="mark"><img src="logo-160.png?v=39" srcset="logo-160.png?v=39 1x, logo-320.png?v=39 2x" width="75" height="66" alt="شعار قوافل طبية رسالة – مدينة نصر"></span>
      <span class="bt"><b>قوافل طبية رسالة</b><span>فرع مدينة نصر</span></span>
    </a>
    <nav class="links" aria-label="التنقل الرئيسي">%s</nav>
    <a class="btn btn-blue btn-sm btn-vol" href="volunteer.html">%s تطوّع معنا</a>
    <button class="burger" data-menu="open" aria-label="فتح القائمة">%s</button>
  </div>
</header>
<div class="m-menu" aria-hidden="true">
  <div class="scrim"></div>
  <div class="panel">
    <button class="x" data-menu="close" aria-label="إغلاق القائمة">%s</button>
    %s
    <a class="btn btn-blue" href="volunteer.html">تطوّع معنا</a>
    <a class="btn btn-ghost" href="donate.html">تبرع الآن</a>
  </div>
</div>
""" % (SITE_NAME, links, I["heart"], I["menu"], I["x"], mlinks)


def footer(active=""):
    return """<footer class="site">
  <div class="container f-g">
    <div class="f-brand">
      <span class="mark"><img src="logo-160.png?v=39" srcset="logo-160.png?v=39 1x, logo-320.png?v=39 2x" width="84" height="74" alt="شعار قوافل طبية رسالة – مدينة نصر" loading="lazy"></span>
      <b>قوافل طبية رسالة – فرع مدينة نصر</b>
      <p>%s — منظومة شبابية تطوعية تقدم الرعاية الطبية والتوعية الصحية للمجتمع.</p>
      <div class="social">
        <a href="https://www.facebook.com/MedicalConvoys.NasrCity/" target="_blank" rel="noopener" aria-label="فيسبوك (الصفحة الرسمية)">%s</a>
        <span class="soon" role="img" aria-label="إنستجرام (قريبًا)" title="قريبًا">%s</span>
        <span class="soon" role="img" aria-label="يوتيوب (قريبًا)" title="قريبًا">%s</span>
        <span class="soon" role="img" aria-label="تيك توك (قريبًا)" title="قريبًا">%s</span>
      </div>
    </div>
    <div>
      <p class="f-title">روابط سريعة</p>
      <ul>
        <li><a href="convoys.html">قوافلنا القادمة</a></li>
        <li><a href="volunteer.html">تطوّع معنا</a></li>
        <li><a href="donate.html">تبرع</a></li>
        <li><a href="partners.html">شراكات</a></li>
        <li><a href="impact.html">أرقامنا</a></li>
        <li><a href="news.html">أخبارنا</a></li>
        <li><a href="gallery.html">معرض الصور</a></li>
        <li><a href="about.html">عن الفرع</a></li>
      </ul>
    </div>
    <div>
      <p class="f-title">مشروعاتنا</p>
      <ul>
        <li><a href="news.html">قوافل غيث الطبية</a></li>
        <li><a href="news.html">مشروع غراس للتوعية</a></li>
        <li><a href="news.html">مشروع جوار المجتمعي</a></li>
        <li><a href="impact.html">التقارير السنوية</a></li>
      </ul>
    </div>
    <div>
      <p class="f-title">تواصل معنا</p>
      <ul class="f-contact">
        <li>%s<span>العنوان: شارع عباس العقاد، مدينة نصر، القاهرة (تجريبي)</span></li>
        <li>%s<span dir="ltr">+20 100 000 0000</span> <span>(رقم تجريبي)</span></li>
        <li>%s<span>nasrcity@example.org</span> <span>(بريد تجريبي)</span></li>
      </ul>
    </div>
  </div>
  <div class="copy">© 2026 قوافل طبية رسالة – فرع مدينة نصر. جميع الحقوق محفوظة.</div>
</footer>
<div class="toast" role="status" aria-live="polite"></div>
<div class="lightbox" role="dialog" aria-label="عرض الصورة">
  <button class="lb-x" aria-label="إغلاق">✕</button>
  <div class="lb-in">
    <div class="ph"></div>
    <div class="lb-cap"><span></span><b>محتوى تجريبي</b></div>
  </div>
</div>
%s
<script src="main.js?v=39" defer></script>
<script src="sheet-convoys.js?v=41" defer></script>
</body>
</html>""" % (SLOGAN, I["fb"], I["ig"], I["yt"], I["tt"], I["pin"], I["phone"], I["mail"], ("" if active == "volunteer" else '<a class="fab" href="volunteer.html" aria-label="تطوع معانا">' + I["heart"] + '<span>تطوع معانا</span></a>'))


def page(title, desc, path, active, main, jsonld=""):
    return head(title, desc, path, jsonld) + header(active) + '<main id="main">' + main + "</main>" + footer(active)


VARIANTS = {
    "عن الفرع": ("pv-about", "org"), "أرقامنا": ("pv-impact", "org"), "أخبارنا": ("pv-news", "doc"),
    "القوافل": ("pv-news", "truck"), "معرض الصور": ("pv-gallery", "media"), "شراكات": ("pv-dark", "users"),
    "تطوّع معنا": ("pv-blue", "heart"), "تبرع": ("pv-dark", "hand"),
}


def photo(src, alt, w=1200, h=800):
    """Real photo slot: drop an approved WebP/AVIF in and call photo(...) instead of ph(...)."""
    return '<img class="ph-img" src="%s" alt="%s" width="%d" height="%d" loading="lazy" decoding="async">' % (src, alt, w, h)


def p_hero(crumb, title, lead):
    var, icon = VARIANTS.get(crumb, ("", "med"))
    return """<section class="p-hero %s">
  <div class="deco"></div>
  <div class="container">
    <div class="txt">
      <nav class="crumb" aria-label="مسار الصفحة"><a href="index.html">الرئيسية</a><span>/</span>%s</nav>
      <h1>%s</h1>
      <p class="lead">%s</p>
    </div>
    <div class="art" aria-hidden="true">%s</div>
  </div>
</section>""" % (var, crumb, title, lead, I[icon])


def s_head(kick, title, sub="", center=False, split=False, link=None):
    cls = "s-head" + (" center" if center else "") + (" split" if split else "")
    inner = "<div><span class=\"kick\">%s</span><h2>%s</h2>%s</div>" % (
        kick, title, "<p>%s</p>" % sub if sub else "")
    if split and link:
        inner += '<a class="s-link" href="%s">%s %s</a>' % (link[0], link[1], I["arrow"])
    return '<div class="%s rv">%s</div>' % (cls, inner)


def demo_note(text="أرقام ومحتوى افتراضي للعرض فقط"):
    return '<span class="demo-note">%s %s</span>' % (I["shield"].replace('width="2"', 'width="2" width="14" height="14"'), text)
