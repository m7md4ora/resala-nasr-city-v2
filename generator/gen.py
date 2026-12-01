# -*- coding: utf-8 -*-
"""Assemble all pages, sitemap, robots, favicon, 404."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import page, BASE, SITE_NAME, SLOGAN, I, p_hero
import pg_home, pg_home2, pg_about, pg_impact, pg_news, pg_gallery, pg_partners, pg_volunteer, pg_donate, pg_convoys

OUT = os.environ.get("OUT_DIR", "/tmp/rnc-new")

HOME_NEXT = '<section class="cv-home" id="cv-home" hidden><div class="container"><div id="cv-next-home" class="cv-next"></div></div></section>'
HOME_MAIN = (pg_home.hero() + HOME_NEXT + pg_home.stats_band() + pg_home.audience()
             + pg_home.about_teaser() + pg_home.services() + pg_home2.convoys()
             + pg_home2.nc_band() + pg_home2.news() + pg_home2.gallery()
             + pg_home2.stories() + pg_home2.join())

JSONLD = """<script type="application/ld+json">
%s
</script>""" % json.dumps({
    "@context": "https://schema.org",
    "@type": "NGO",
    "name": SITE_NAME,
    "slogan": SLOGAN,
    "url": BASE,
    "description": "فريق شبابي تطوعي يوصل الرعاية الطبية والتوعية الصحية إلى الناس عبر قوافل ومشروعات منظمة.",
    "areaServed": "Nasr City, Cairo, Egypt",
    "nonprofitStatus": "NonprofitType",
}, ensure_ascii=False, indent=1)

# hash-route continuity: old SPA links like /#/about redirect to the new static pages
HASH_REDIRECT = """<script>
(function(){var h=location.hash;if(h&&h.indexOf('#/')===0){var p=h.slice(2).split('?')[0]||'index';location.replace(p+'.html');}})();
</script>"""

PAGES = {
    "index.html": ("الرئيسية", "قوافل طبية رسالة – فرع مدينة نصر: رعاية طبية وتوعية صحية مجانية عبر شباب متطوع. إيد في إيد لإنقاذ حياة مريض.", "", "home",
                   HASH_REDIRECT + HOME_MAIN, JSONLD),
    "convoys.html": ("قوافلنا", "مواعيد القوافل الطبية القادمة لفرع مدينة نصر وأماكنها وكيف تتم القافلة (بيانات تجريبية).", "convoys.html", "convoys", pg_convoys.list_main(), ""),
    "convoy.html": ("تفاصيل القافلة", "تفاصيل قافلة طبية: الموعد والمكان والخدمات والبرنامج والتسجيل.", "convoy.html", "convoys", pg_convoys.detail_main(), ""),
    "about.html": ("عن الفرع", "تعرف على قصة فرع مدينة نصر ورؤيته ورسالته ولجانه الست وطرق التواصل.", "about.html", "about", pg_about.render(), ""),
    "impact.html": ("أرقامنا", "لوحة أثر فرع مدينة نصر: قوافل ومستفيدون وكشوف وساعات تطوع وتقارير سنوية (بيانات تجريبية).", "impact.html", "impact", pg_impact.render(), ""),
    "news.html": ("أخبارنا", "أحدث قوافل وفعاليات مشروعات غيث وغراس وجوار في فرع مدينة نصر.", "news.html", "news", pg_news.render(), ""),
    "gallery.html": ("معرض الصور", "لقطات من قوافل وفعاليات فرع مدينة نصر — صور افتراضية للعرض.", "gallery.html", "gallery", pg_gallery.render(), ""),
    "partners.html": ("شراكات", "رعاية وشراكات مؤسسية مع قوافل طبية رسالة – فرع مدينة نصر، مع تقارير أثر واضحة.", "partners.html", "partners", pg_partners.render(), ""),
    "volunteer.html": ("تطوّع معنا", "لا يلزم أن تكون طبيبًا لتصنع فرقًا. انضم إلى لجان فرع مدينة نصر التطوعية.", "volunteer.html", "volunteer", pg_volunteer.render(), ""),
    "donate.html": ("تبرع", "تبرعك يصل إلى قافلة: مبالغ وطرق تبرع متعددة بشفافية كاملة (نموذج تجريبي).", "donate.html", "donate", pg_donate.render(), ""),
}

FOUR_OH_FOUR = page(
    "الصفحة غير موجودة", "الصفحة المطلوبة غير موجودة.", "404.html", "",
    HASH_REDIRECT + """<section class="p-hero" style="min-height:52vh;display:grid;align-items:center">
  <div class="container" style="text-align:center;display:block">
    <h1 style="font-size:4rem">404</h1>
    <p class="lead" style="margin-inline:auto">يبدو أن هذه الصفحة انتقلت مع قافلة إلى مكان آخر.</p>
    <div style="margin-top:1.4rem"><a class="btn btn-blue" href="index.html">عودة إلى الرئيسية</a></div>
  </div>
</section>""")

FAVICON = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0B3154"/><path d="M32 16v32M16 32h32" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="48" cy="16" r="7" fill="#D92332"/></svg>"""


import re
def fix_heads(html, path):
    import re
    if path.endswith('news.html'):
        html=html.replace('</body>','<script src="sheet-news.js?v=41" defer></script>\n</body>',1)
    if path in ('impact.html','news.html'):
        # no h2 before the first h3 on these pages: expose them as level 2 (visual style unchanged)
        if path=='news.html' or True:
            def rep(m, c=[0]):
                return '<h3 aria-level="2"'+m.group(1)+'>'
            if path=='news.html':
                html=re.sub(r'<h3((?:\s[^>]*)?)>',rep,html)
            else:
                cut=html.find('<h2')
                head,tail=(html[:cut],html[cut:]) if cut>0 else (html,'')
                head=re.sub(r'<h3((?:\s[^>]*)?)>',rep,head)
                html=head+tail
    return html

def fix_labels(html):
    n=[0]
    def rep(m):
        n[0]+=1; i="fld%d"%n[0]
        return '<div class="f-field"><label for="%s">%s</label><%s id="%s"'%(i,m.group(1),m.group(2),i)
    return re.sub(r'<div class="f-field"><label>(.*?)</label><(input|select|textarea)',rep,html)

def fix_gal(html):
    return re.sub(r'<div class="gal-i rv" data-cat="([^"]*)" data-cap="([^"]*)"',lambda m:'<div class="gal-i rv" tabindex="0" role="button" aria-label="تكبير الصورة: %s" data-cat="%s" data-cap="%s"'%(m.group(2),m.group(1),m.group(2)),html)

def main():
    for fname, (title, desc, path, active, main_html, jsonld) in PAGES.items():
        full_title = SITE_NAME if fname == "index.html" else "%s | %s" % (title, SITE_NAME)
        html = fix_heads(fix_gal(fix_labels(page(full_title, desc, path, active, main_html, jsonld))), path)
        with open(os.path.join(OUT, fname), "w", encoding="utf-8") as f:
            f.write(html)
        print("wrote", fname, len(html))
    with open(os.path.join(OUT, "404.html"), "w", encoding="utf-8") as f:
        f.write(FOUR_OH_FOUR)
    with open(os.path.join(OUT, "200.html"), "w", encoding="utf-8") as f:
        f.write(FOUR_OH_FOUR)
    with open(os.path.join(OUT, "favicon.svg"), "w", encoding="utf-8") as f:
        f.write(FAVICON)
    with open(os.path.join(OUT, "robots.txt"), "w", encoding="utf-8") as f:
        f.write("User-agent: *\nAllow: /\nSitemap: %ssitemap.xml\n" % BASE)
    urls = "".join("  <url><loc>%s%s</loc></url>\n" % (BASE, p) for p in
                   ["", "convoys.html", "about.html", "impact.html", "news.html", "gallery.html", "partners.html", "volunteer.html", "donate.html"])
    with open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s</urlset>\n' % urls)
    print("sitemap/robots/404/favicon done. BASE =", BASE)


if __name__ == "__main__":
    main()
