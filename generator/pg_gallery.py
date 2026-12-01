# -*- coding: utf-8 -*-
from common import ph, p_hero

ITEMS = [
    ("gaith", 1, "med", "لحظات من قافلة غيث الكبرى", 260),
    ("gaith", 2, "med", "عيادة الباطنة المتنقلة", 200),
    ("gaith", 3, "lab", "ركن التحاليل والفحوصات", 230),
    ("gaith", 2, "med", "قافلة العيون وقياس النظر", 190),
    ("gharas", 4, "shield", "حملة الكشف المبكر عن السكر والضغط", 220),
    ("gharas", 1, "org", "ورشة الإسعافات الأولية للأسر", 250),
    ("gharas", 3, "media", "تدريب فريق الميديا", 180),
    ("gewar", 2, "users", "يوم التطوع المفتوح", 210),
    ("gewar", 1, "heart", "مبادرة زيارة الأسر", 240),
    ("gewar", 3, "users", "فعالية يوم الصحة المجتمعي", 200),
    ("gaith", 4, "heart", "ابتسامة مستفيد بعد الكشف", 230),
    ("gharas", 2, "shield", "توعية صحية في مركز الشباب", 190),
]


def render():
    items = ""
    for cat, v, g, cap, h in ITEMS:
        items += """<div class="gal-i rv" data-cat="%s" data-cap="%s">
      <div style="height:%dpx">%s</div>
      <span class="cap">%s</span>
    </div>""" % (cat, cap, h, ph(v, g), cap)
    return (p_hero("معرض الصور", "معرض الصور", "لقطات من القوافل والفعاليات — كل الصور افتراضية للعرض (محتوى تجريبي).")
            + """<section><div class="container">
      <div class="filter-bar" data-group="gal">
        <button class="f-chip on" data-filter="all">الكل</button>
        <button class="f-chip" data-filter="gaith">غيث</button>
        <button class="f-chip" data-filter="gharas">غراس</button>
        <button class="f-chip" data-filter="gewar">جوار</button>
      </div>
      <div class="gal-g" data-cat-group="gal">%s</div>
    </div></section>""" % items)
