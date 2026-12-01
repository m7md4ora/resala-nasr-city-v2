# -*- coding: utf-8 -*-
"""قوافلنا: upcoming convoys list + per-convoy page (data comes from the Google Sheet tab 'القوافل')."""
from common import I, p_hero, s_head, demo_note

STEPS = [
    ("cal", "اعرف الموعد", "تابع موعد القافلة القادمة ومكانها من هذه الصفحة."),
    ("doc", "سجّل (إن وُجد نموذج)", "لو القافلة عليها تسجيل مسبق، املأ نموذج جوجل البسيط. التسجيل مجاني ولا يُجمع أي مبلغ."),
    ("users", "احضر في الموعد", "تعالَ مع أسرتك في وقت القافلة، وخُذ معك أي تقارير أو أدوية حالية."),
    ("med", "اكشف مجانًا", "يستقبلك الفريق الطبي والمتطوعون ويوجّهونك للعيادة أو الخدمة المناسبة."),
]
SERVICES = [
    ("med", "عيادات متعددة التخصصات", "كشف طبي مجاني على يد أطباء متطوعين."),
    ("lab", "تحاليل وفحوصات", "قياس السكر والضغط وتحاليل أساسية حسب القافلة."),
    ("heart", "صرف أدوية أساسية", "أدوية للحالات التي يحددها الطبيب، بحسب المتاح."),
    ("shield", "توعية صحية", "فقرات توعية للأسر عن الوقاية والكشف المبكر."),
]


def how():
    items = "".join(
        '<li class="rv d%d"><span class="n">%d</span><span class="ic">%s</span><div><b>%s</b><span>%s</span></div></li>'
        % (i % 3 + 1, i + 1, I[ic], t, d) for i, (ic, t, d) in enumerate(STEPS))
    return """<section class="sec-alt"><div class="container">%s<ol class="how-g">%s</ol>
    <p class="cv-note">%s</p></div></section>""" % (
        s_head("خطوة بخطوة", "كيف تتم القافلة؟", "من لحظة معرفتك بالموعد حتى الكشف.", center=True), items,
        demo_note("نص مبدئي مكتوب للعرض، يراجعه الفرع قبل النشر"))


def services():
    items = "".join(
        '<div class="svc rv d%d"><span class="ic">%s</span><h3>%s</h3><p>%s</p></div>' % (i % 3 + 1, I[ic], t, d)
        for i, (ic, t, d) in enumerate(SERVICES))
    return """<section><div class="container">%s<div class="way-g svc4">%s</div>
    <p class="cv-note">%s</p></div></section>""" % (
        s_head("ماذا نقدّم", "خدمات القافلة", "الخدمات تختلف من قافلة لأخرى، وتفاصيل كل قافلة في صفحتها.", center=True), items,
        demo_note("خدمات عامة للعرض، تُعدَّل حسب كل قافلة"))


def list_main():
    hero = p_hero("القوافل", "قوافلنا القادمة", "مواعيد القوافل القادمة وأماكنها وكيف تشارك.")
    up = """<section><div class="container">%s
      <div id="cv-next" class="cv-next" aria-live="polite"></div>
      <div id="cv-list" class="cv-list" aria-live="polite"><p class="cv-empty">جاري تحميل القوافل…</p></div>
      <p id="cv-demo-note" class="cv-note" hidden></p>
    </div></section>""" % s_head("المواعيد", "القوافل القادمة", "اضغط على أي قافلة لتفاصيلها.", center=True)
    partners = """<section class="sec-alt"><div class="container">%s
      <div class="pl-slot" data-partners-slot><b>مكان شعارات الشركاء</b><span>لن تظهر أي شعارات إلا بعد موافقة كل شريك. (مكان تجريبي فارغ)</span></div></div></section>""" % s_head("بالتعاون مع", "شركاء القوافل", "", center=True)
    return hero + up + how() + services() + partners


def detail_main():
    hero = """<section class="p-hero pv-news"><div class="deco"></div><div class="container"><div class="txt">
      <nav class="crumb" aria-label="مسار الصفحة"><a href="index.html">الرئيسية</a><span>/</span><a href="convoys.html">القوافل</a><span>/</span><span id="cd-crumb">قافلة</span></nav>
      <h1 id="cd-title">القافلة</h1><p class="lead" id="cd-lead">جاري التحميل…</p></div>
      <div class="art" aria-hidden="true">%s</div></div></section>""" % I["truck"]
    body = """<section><div class="container"><div id="cd" class="cd" aria-live="polite"><p class="cv-empty">جاري تحميل تفاصيل القافلة…</p></div></div></section>"""
    return hero + body
