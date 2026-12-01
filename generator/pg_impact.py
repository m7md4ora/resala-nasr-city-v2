# -*- coding: utf-8 -*-
from common import I, p_hero, s_head, demo_note


def big_stats():
    data = [("120", "+", "قافلة طبية"), ("45,800", "+", "مستفيد"), ("62,400", "+", "كشف وفحص طبي"),
            ("350", "+", "متطوع"), ("18", "+", "تخصص طبي"), ("28,500", "+", "ساعة تطوع")]
    return '<div class="big-g">' + "".join(
        '<div class="big rv d%d"><div class="num"><span data-count="%s">0</span><i>%s</i></div><div class="lbl">%s</div></div>'
        % (i % 3 + 1, n.replace(",", ""), suf, lbl)
        for i, (n, suf, lbl) in enumerate(data)) + "</div>"


def charts():
    years = [("2022", "6.2K", 31), ("2023", "9.8K", 49), ("2024", "13.5K", 68), ("2025", "17.1K", 86), ("2026", "19.9K", 100)]
    bars = "".join(
        '<div class="bar"><i data-h="%d"><span class="val">%s</span></i><b>%s</b></div>' % (h, v, y)
        for y, v, h in years)
    specs = [("الباطنة", 28), ("العيون", 22), ("الأسنان", 18), ("العظام", 14), ("الأطفال", 12)]
    hbars = "".join(
        '<li><div class="row"><b>%s</b><span>%d%%</span></div><div class="track"><div class="fill" data-w="%d"></div></div></li>'
        % (n, v, v) for n, v in specs)
    return """<section>
  <div class="container" style="display:grid;grid-template-columns:1fr 1fr;gap:1.4rem" id="charts">
    <div class="chart rv">
      <h3>المستفيدون سنويًا <small style="color:var(--muted-t);font-weight:600">(بالآلاف — تجريبي)</small></h3>
      <div class="bars">%s</div>
    </div>
    <div class="chart rv d1">
      <h3>التخصصات الأكثر طلبًا <small style="color:var(--muted-t);font-weight:600">(نسبة الكشوف — تجريبي)</small></h3>
      <ul class="hbar">%s</ul>
    </div>
  </div>
  <style>@media(max-width:860px){#charts{grid-template-columns:1fr!important}}</style>
</section>""" % (bars, hbars)


def reports():
    data = [("التقرير السنوي 2026", "ملخص العام كاملًا (نموذج)"),
            ("التقرير السنوي 2025", "ملخص العام كاملًا (نموذج)"),
            ("تقرير قافلة غيث الكبرى", "تقرير قافلة مفصل (نموذج)")]
    items = "".join(
        '<div class="rep rv d%d"><span class="ic">%s</span><div><b>%s</b><span>%s</span></div><span class="dl">تحميل PDF (نموذج)</span></div>'
        % (i + 1, I["doc"], t, s) for i, (t, s) in enumerate(data))
    return """<section class="sec-alt">
  <div class="container">
    %s
    <div class="rep-g">%s</div>
    <div style="text-align:center;margin-top:1.4rem">%s</div>
  </div>
</section>""" % (s_head("الشفافية", "التقارير السنوية", "ننشر أرقامنا وتقاريرنا للجميع.", center=True), items, demo_note("روابط التحميل نماذج — الملفات الفعلية تُرفع عند الإطلاق"))


def render():
    return (p_hero("أرقامنا", "أرقامنا", "لوحة أثر بسيطة وواضحة (بيانات تجريبية).")
            + '<section><div class="container">%s<div style="text-align:center;margin-top:1.2rem">%s</div></div></section>'
            % (big_stats(), demo_note("أرقام افتراضية للعرض فقط"))
            + charts() + reports())
