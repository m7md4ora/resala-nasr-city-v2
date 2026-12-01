# -*- coding: utf-8 -*-
"""Homepage sections F-L."""
from common import I, ph, s_head, demo_note, SLOGAN


def convoys():
    cards = [
        (1, "قافلة طبية", "blue", "قافلة غيث الكبرى: عيادات متعددة التخصصات", "12 أكتوبر 2026", "الحي العاشر، مدينة نصر"),
        (2, "فعالية", "red", "حملة الكشف المبكر عن السكر والضغط", "28 سبتمبر 2026", "ساحة الحي السابع"),
        (3, "نشاط تطوعي", "dark", "يوم التطوع المفتوح للمتطوعين الجدد", "15 سبتمبر 2026", "مقر الفرع"),
    ]
    items = ""
    for i, (v, chip, cc, title, date, place) in enumerate(cards):
        items += """<article class="conv rv d%d">
      <div class="thumb">%s<span class="date">%s %s</span></div>
      <div class="body">
        <span class="chip %s">%s</span>
        <h3>%s</h3>
        <p class="meta">%s %s</p>
        <a class="more" href="news.html">التفاصيل %s</a>
      </div>
    </article>""" % (i + 1, ph(v, "med"), I["cal"], date, cc, chip, title, I["pin"], place, I["arrow"])
    return """<section class="sec-alt">
  <div class="container">
    %s
    <div class="conv-g">%s</div>
  </div>
</section>""" % (s_head("قوافلنا", "أحدث القوافل والفعاليات", "تابع أين وصلت قوافلنا وماذا قدّمت.", split=True, link=("news.html", "كل الأخبار والمشروعات")), items)


def nc_band():
    feats = [
        ("pin", "تغطية أحياء مدينة نصر", "نصل إلى الأحياء والمناطق الأكثر احتياجًا داخل مدينة نصر أولًا."),
        ("org", "مقر ثابت ولجان منظمة", "ست لجان متخصصة تعمل على مدار العام وليس يوم القافلة فقط."),
        ("users", "شراكات محلية فعّالة", "مؤسسات وصيدليات وجامعات تساند القوافل بالمستلزمات والفرق."),
    ]
    items = "".join(
        '<li class="rv d%d"><span class="ic">%s</span><div><b>%s</b><span>%s</span></div></li>'
        % (i + 1, I[ic], b, s) for i, (ic, b, s) in enumerate(feats))
    return """<section class="nc-band">
  <div class="container nc-g">
    <div class="rv">
      <h2>من قلب <em>مدينة نصر</em> ننطلق،<br>وإلى كل محتاج فيها نصل</h2>
      <p>فرع مدينة نصر هو أقرب نقطة عطاء لأهل المنطقة: قوافل شهرية، ومشروعات توعية، وفريق يعرف الشارع ويعرفه الشارع.</p>
      <div style="margin-top:1rem">%s</div>
    </div>
    <ul class="nc-feats">%s</ul>
  </div>
</section>""" % (demo_note(), items)


def news():
    def card(v, chip, cc, title, meta, featured=False, d=1):
        cls = "news-c rv d%d" % d + (" featured" if featured else "")
        return """<article class="%s">
      <div class="thumb">%s</div>
      <div class="body">
        <span class="chip %s">%s</span>
        <h3>%s</h3>
        <p class="meta">%s</p>
      </div>
    </article>""" % (cls, ph(v, "cal"), cc, chip, title, meta)
    items = (
        card(1, "غيث · قافلة طبية", "blue", "قافلة غيث الكبرى: عيادات متعددة التخصصات", "12 أكتوبر 2026 · الحي العاشر، مدينة نصر", True, 1)
        + card(2, "غراس · فعالية", "red", "حملة الكشف المبكر عن السكر والضغط", "28 سبتمبر 2026 · ساحة الحي السابع", False, 2)
        + card(3, "جوار · نشاط تطوعي", "dark", "يوم التطوع المفتوح للمتطوعين الجدد", "15 سبتمبر 2026 · مقر الفرع", False, 3)
    )
    return """<section>
  <div class="container">
    %s
    <div class="news-g">%s</div>
  </div>
</section>""" % (s_head("مجلة الفرع", "آخر أخبارنا", "أحدث القوافل والفعاليات والأنشطة.", split=True, link=("news.html", "كل الأخبار")), items)


def gallery():
    items_data = [
        (1, "med", "لحظات من قافلة غيث الكبرى", 250),
        (2, "users", "فريق التنظيم يوم القافلة", 190),
        (3, "lab", "ركن التحاليل والفحوصات", 230),
        (4, "heart", "ابتسامة مستفيد بعد الكشف", 210),
        (1, "media", "توثيق لجنة الميديا", 180),
        (2, "shield", "حملة الكشف المبكر", 240),
    ]
    items = ""
    for i, (v, g, cap, h) in enumerate(items_data):
        items += """<div class="gal-i rv d%d" data-cap="%s">
      <div style="height:%dpx">%s</div>
      <span class="cap">%s</span>
    </div>""" % (i % 3 + 1, cap, h, ph(v, g), cap)
    return """<section class="sec-alt">
  <div class="container">
    %s
    <div class="gal-g">%s</div>
  </div>
</section>""" % (s_head("من الميدان", "معرض الصور", "لقطات من قوافلنا وفعالياتنا — كل الصور افتراضية للعرض.", split=True, link=("gallery.html", "كل الصور")), items)


def stories():
    data = [
        (2, "حاجة فاطمة، 64 سنة، من الحي العاشر، وصلت للقافلة وهي لا تستطيع قراءة الوصفة. خرجت بنظارة جديدة وموعد متابعة. «ربنا يخليكم لبعض، حسيت إن في حد شايلني»."),
        (3, "عم محمود، سائق ميكروباص، اكتشف ارتفاع الضغط في حملة الكشف المبكر قبل أي مضاعفات. «الكشف المجاني ده غيّر حياتي، بقيت أتابع أول بأول»."),
    ]
    items = ""
    for i, (v, q) in enumerate(data):
        who, quote = q.split("، ", 1)[0], q
        items += """<article class="story rv d%d">
      <div class="thumb">%s</div>
      <div>
        <q>%s</q>
        <p class="who"><b>%s</b> — قصة افتراضية للعرض</p>
      </div>
    </article>""" % (i + 1, ph(v, "heart"), quote, who)
    return """<section>
  <div class="container">
    %s
    <div class="story-g">%s</div>
  </div>
</section>""" % (s_head("قصص الأثر", "أثر يُروى", "خلف كل رقم قصة إنسان. هذه قصص افتراضية تمثل نوع الأثر الذي نعمل من أجله.", center=True), items)


def join():
    return """<section>
  <div class="container">
    <div class="join rv">
      <h2>%s</h2>
      <p>سواء بوقتك كمتطوع، أو بتبرعك، أو برعاية مؤسستك — مكانك معنا محجوز في القافلة القادمة.</p>
      <div class="cta">
        <a class="btn btn-red" href="volunteer.html">انضم كمتطوع</a>
        <a class="btn btn-ghost-w" href="donate.html">تبرع الآن</a>
        <a class="btn btn-ghost-w" href="partners.html">كن شريكًا</a>
      </div>
    </div>
  </div>
</section>""" % SLOGAN
