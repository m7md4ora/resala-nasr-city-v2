# -*- coding: utf-8 -*-
from common import I, ph, p_hero, s_head

ITEMS = [
    ("gaith", 1, "قافلة طبية", "blue", "غيث", "قافلة غيث الكبرى: عيادات متعددة التخصصات", "12 أكتوبر 2026", "الحي العاشر، مدينة نصر"),
    ("gharas", 2, "فعالية", "red", "غراس", "حملة الكشف المبكر عن السكر والضغط", "28 سبتمبر 2026", "ساحة الحي السابع"),
    ("gewar", 3, "نشاط تطوعي", "dark", "جوار", "يوم التطوع المفتوح للمتطوعين الجدد", "15 سبتمبر 2026", "مقر الفرع"),
    ("gaith", 2, "قافلة طبية", "blue", "غيث", "قافلة التحاليل والفحوصات المعملية", "30 أغسطس 2026", "المنطقة السادسة"),
    ("gewar", 1, "فعالية", "red", "جوار", "فعالية يوم الصحة المجتمعي", "16 أغسطس 2026", "حديقة الحي الثامن"),
    ("gharas", 3, "نشاط تطوعي", "dark", "غراس", "ورشة الإسعافات الأولية للأسر", "2 أغسطس 2026", "مركز شباب مدينة نصر"),
    ("gaith", 3, "قافلة طبية", "blue", "غيث", "قافلة العيون وقياس النظر", "19 يوليو 2026", "المنطقة الأولى"),
    ("gewar", 2, "فعالية", "red", "جوار", "مبادرة زيارة الأسر الأولى بالرعاية", "5 يوليو 2026", "مدينة نصر"),
    ("gharas", 1, "نشاط تطوعي", "dark", "غراس", "تدريب فريق الميديا على توثيق القوافل", "21 يونيو 2026", "مقر الفرع"),
]

PROJECTS = [
    ("p1", "غيث", "قوافل طبية دورية متعددة التخصصات تصل إلى الأحياء الأكثر احتياجًا."),
    ("p2", "غراس", "مشروع التوعية الصحية: كشف مبكر، ورش أسر، وتدريب إسعافات أولية."),
    ("p3", "جوار", "مشروع مجتمعي: فعاليات صحية وزيارات للأسر الأولى بالرعاية."),
]


def render():
    projs = "".join(
        '<div class="proj %s rv d%d"><h3>%s</h3><p>%s</p></div>' % (cls, i + 1, t, d)
        for i, (cls, t, d) in enumerate(PROJECTS))
    cards = ""
    for i, (cat, v, kind, cc, proj, title, date, place) in enumerate(ITEMS):
        cards += """<article class="conv rv" data-cat="%s">
      <div class="thumb">%s<span class="date">%s %s</span></div>
      <div class="body">
        <span class="chip %s">%s · %s</span>
        <h3>%s</h3>
        <p class="meta">%s %s</p>
      </div>
    </article>""" % (cat, ph(v, "med"), I["cal"], date, cc, proj, kind, title, I["pin"], place)
    return (p_hero("أخبارنا", "أخبارنا ومشروعاتنا", "تابع قوافلنا وفعالياتنا ومشروعاتنا الثلاثة.")
            + """<section><div class="container"><div class="proj-g">%s</div>
      <div class="filter-bar" data-group="news">
        <button class="f-chip on" data-filter="all">الكل</button>
        <button class="f-chip" data-filter="gaith">غيث</button>
        <button class="f-chip" data-filter="gharas">غراس</button>
        <button class="f-chip" data-filter="gewar">جوار</button>
      </div>
      <div class="conv-g" data-cat-group="news">%s</div>
      <p style="text-align:center;color:var(--muted-t);font-size:.85rem;margin-top:1.6rem">كل الأخبار والصور محتوى تجريبي للعرض.</p>
    </div></section>""" % (projs, cards))
