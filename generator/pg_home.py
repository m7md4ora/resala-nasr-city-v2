# -*- coding: utf-8 -*-
"""Homepage sections A-E."""
from common import I, ph, s_head, demo_note, SLOGAN


def hero():
    return """<section class="hero">
  <div class="container grid">
    <div class="copy rv in">
      <span class="kicker">قوافل طبية رسالة · فرع مدينة نصر</span>
      <h1>العطاء ليس مجرد مساعدة،<br>العطاء <em>أثرٌ يبقى</em></h1>
      <p class="lead">فريق شبابي تطوعي يوصل الرعاية الطبية والتوعية الصحية إلى الناس عبر قوافل ومشروعات منظمة، ونقيس أثرها ونعرضه بشفافية.</p>
      <svg class="ecg" style="color:var(--red)" viewBox="0 0 230 40" fill="none" aria-hidden="true"><path pathLength="1" d="M2 20 H58 L70 6 L84 34 L96 12 L106 20 H138 L148 13 L158 27 L168 20 H228" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div class="cta">
        <a class="btn btn-blue" href="volunteer.html">تطوّع معنا</a>
        <a class="btn btn-red" href="donate.html">تبرع الآن</a>
        <a class="btn btn-ghost" href="about.html">تعرّف على الفرع</a>
      </div>
      <div class="trust">
        <span class="avatars"><i>أ</i><i>م</i><i>س</i><i>+</i></span>
        <span><b class="hand">%s</b> — شعارنا مع كل قافلة.</span>
      </div>
    </div>
    <div class="h-media rv in">
      <span class="shape s1"></span><span class="shape s2"></span>
            <span class="plus" style="top:8%%;right:42%%">+</span>
      <span class="plus" style="bottom:20%%;left:18%%">+</span>
      <div class="main reveal-img">%s</div>
      <div class="h-sub">%s</div>
      <div class="card-float cf1">
        <span class="ic" style="background:var(--red-l);color:var(--red)">%s</span>
        <span><b>+120 قافلة</b><span>قوافل طبية منظمة (تجريبي)</span></span>
      </div>
      <div class="card-float cf2">
        <span class="ic" style="background:var(--blue-l);color:var(--blue)">%s</span>
        <span><b>+45,800 مستفيد</b><span>وصلت إليهم الرعاية (تجريبي)</span></span>
      </div>
    </div>
  </div>
</section>""" % (SLOGAN, ph(1, "med"), ph(4, "heart"), I["heart"], I["users"])


def stats_band():
    stats = [("120", "+", "قافلة طبية", "truck"), ("45,800", "+", "مستفيد", "users"), ("350", "+", "متطوع", "heart"), ("18", "+", "تخصص طبي", "med")]
    cells = "".join(
        '<div class="stat rv d%d"><span class="si">%s</span><div class="num"><span data-count="%s">0</span><i>%s</i></div><div class="lbl">%s</div></div>'
        % (k + 1, I[ic], n.replace(",", ""), suf, lbl) for k, (n, suf, lbl, ic) in enumerate(stats))
    return """<section class="stats-band">
  <div class="container">
    <div class="stats-card">%s</div>
    <p class="stats-foot">أرقام افتراضية (DEMO) للعرض فقط. <a class="s-link" href="impact.html">كل الأرقام والتقارير %s</a></p>
  </div>
</section>""" % (cells, I["arrow"])


def audience():
    cards = [
        ("volunteer.html", "heart", "أرغب في التطوع", "انضم إلى فريق المتطوعين واختر لجنتك"),
        ("donate.html", "med", "أرغب في التبرع", "تبرع مالي أو عيني يصل إلى قافلة"),
        ("partners.html", "users", "شركة ترغب في الشراكة", "رعاية وشراكات مع تقارير أثر واضحة"),
        ("impact.html", "org", "أرغب في الإحصائيات", "إحصائيات وتقارير سنوية"),
        ("news.html", "cal", "أرغب في متابعة أعمالنا", "القوافل والمشروعات وآخر الأخبار"),
    ]
    items = "".join(
        '<a class="svc rv d%d" href="%s"><span class="ic">%s</span><h3>%s</h3><p>%s</p></a>'
        % (i % 4 + 1, href, I[ic], t, d) for i, (href, ic, t, d) in enumerate(cards))
    return """<section>
  <div class="container">
    %s
    <div class="svc-g">%s</div>
  </div>
</section>""" % (s_head("شارك معنا", "كيف تود أن تشارك معنا؟", "خمس طرق تبدأ بها رحلتك مع قوافل رسالة – فرع مدينة نصر.", center=True), items)


def about_teaser():
    points = [
        "قوافل طبية منظمة بتخصصات متعددة تصل إلى الأحياء",
        "مشروعات غيث وغراس وجوار تغطي العلاج والتوعية والمجتمع",
        "قياس أثر وتقارير سنوية بشفافية كاملة",
    ]
    pts = "".join('<li><span class="dot">%s</span>%s</li>' % (I["check"], p) for p in points)
    return """<section class="sec-alt">
  <div class="container about-g">
    <div class="media rv reveal-img">
      %s
      <div class="exp"><b>منذ 2018</b><span>سنوات من العطاء المستمر</span></div>
    </div>
    <div class="rv d1">
      <span class="kick" style="color:var(--red);font-weight:700;font-size:.85rem;display:inline-flex;align-items:center;gap:.5rem">— قصتنا</span>
      <h2 style="font-size:clamp(1.5rem,3.4vw,2.2rem);font-weight:var(--fw-h2);color:var(--blue-d);margin:.5rem 0 .7rem;line-height:1.45">شباب يوصل الرعاية الطبية لمن يحتاجها</h2>
      <p style="color:var(--muted-t)">بدأ الفرع بمجموعة صغيرة من الشباب جمعهم هدف واحد: أن تصل الرعاية الطبية إلى كل محتاج. ومع كل قافلة كبر الفريق وتنوعت لجانه. (نص تجريبي)</p>
      <ul class="points">%s</ul>
      <a class="btn btn-ghost" href="about.html">اعرف المزيد عن الفرع</a>
    </div>
  </div>
</section>""" % (ph(2, "users"), pts)


def services():
    cards = [
        ("med", "قوافل طبية متعددة التخصصات", "عيادات متنقلة تغطي الباطنة والعيون والأسنان والعظام والأطفال وغيرها."),
        ("lab", "تحاليل وفحوصات معملية", "فحوصات أساسية وقياس سكر وضغط داخل القوافل مع تنظيم النتائج."),
        ("shield", "توعية صحية مجتمعية", "حملات كشف مبكر وورش إسعافات أولية وإرشاد صحي للأسر."),
        ("heart", "دعم ومتابعة الأسر", "مبادرات زيارة الأسر الأولى بالرعاية ومتابعة الحالات بعد القوافل."),
    ]
    items = "".join(
        '<div class="svc rv d%d"><span class="ic">%s</span><h3>%s</h3><p>%s</p></div>'
        % (i + 1, I[ic], t, d) for i, (ic, t, d) in enumerate(cards))
    return """<section>
  <div class="container">
    %s
    <div class="svc-g">%s</div>
    <div style="text-align:center">%s</div>
  </div>
</section>""" % (s_head("ماذا نقدم", "خدماتنا للمجتمع", "من الكشف إلى التحاليل إلى التوعية، منظومة متكاملة حول المريض.", center=True), items, demo_note())
