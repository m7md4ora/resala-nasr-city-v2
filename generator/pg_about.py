# -*- coding: utf-8 -*-
from common import I, ph, p_hero, s_head, SLOGAN


def committees():
    data = [
        ("med", "اللجنة الطبية", "تنسق مع الأطباء والتخصصات المشاركة، وتجهز العيادات وخط سير الكشف في القوافل."),
        ("lab", "لجنة المعامل", "تدير التحاليل والفحوصات الأساسية في القوافل وتنظم العينات والنتائج."),
        ("media", "لجنة الميديا والدعاية", "توثق القوافل وتصمم المحتوى وتدير حضور الفرع على السوشيال ميديا."),
        ("users", "لجنة الموارد البشرية", "تستقبل المتطوعين الجدد وتتابع التزامهم وتنظم تطويرهم داخل الفرع."),
        ("org", "لجنة التنظيم", "تنظم الحضور وخط سير المستفيدين والعمل الميداني يوم القافلة."),
        ("truck", "لجنة الدعم اللوجستي", "تضم لجان الدعم اللوجستي والعلاقات العامة والمشتريات، وتساند باقي اللجان في كل قافلة."),
    ]
    return "".join(
        '<div class="cmt rv d%d"><span class="ic">%s</span><h3>%s</h3><p>%s</p></div>'
        % (i % 3 + 1, I[ic], t, d) for i, (ic, t, d) in enumerate(data))


def contact():
    return """<section class="sec-alt">
  <div class="container about-g" style="align-items:start">
    <div class="rv">
      %s
      <ul class="points" style="margin-top:1.6rem">
        <li><span class="dot">%s</span><span><b>العنوان:</b> شارع عباس العقاد، مدينة نصر، القاهرة (تجريبي)</span></li>
        <li><span class="dot">%s</span><span><b>الهاتف:</b> <span dir="ltr">+20 100 000 0000</span> <span>(رقم تجريبي)</span></span></li>
        <li><span class="dot">%s</span><span><b>البريد:</b> nasrcity@example.org (بريد تجريبي)</span></li>
      </ul>
      <div style="margin-top:1.2rem">%s</div>
    </div>
    <form class="form rv d1" data-demo>
      <h3>أرسل رسالتك</h3>
      <p class="sub">نموذج تجريبي — لا يتم إرسال أي بيانات حاليًا.</p>
      <div class="f-row">
        <div class="f-field"><label>الاسم <i>*</i></label><input type="text" required placeholder="اسمك الكامل"></div>
        <div class="f-field"><label>البريد الإلكتروني <i>*</i></label><input type="email" required placeholder="you@example.com" dir="ltr"></div>
      </div>
      <div class="f-field"><label>رسالتك <i>*</i></label><textarea required placeholder="اكتب رسالتك هنا..."></textarea></div>
      <button class="btn btn-blue" type="submit">أرسل الرسالة</button>
      <p class="note">%s بيانات المتطوعين لا تُعرض علنًا. (نموذج تجريبي)</p>
    </form>
  </div>
</section>""" % (
        s_head("تواصل", "تواصل معنا", "يسعدنا سماعك في أي وقت."),
        I["pin"], I["phone"], I["mail"],
        '<span class="demo-note">بيانات التواصل الحقيقية تُضاف عند الإطلاق</span>',
        I["shield"].replace("<svg ", '<svg width="14" height="14" ', 1))


def render():
    story = """<section>
  <div class="container about-g">
    <div class="rv">
      <span class="kick" style="color:var(--red);font-weight:700;font-size:.85rem;display:inline-flex;align-items:center;gap:.5rem">— قصتنا</span>
      <h2 style="font-size:clamp(1.5rem,3.4vw,2.2rem);font-weight:var(--fw-h2);color:var(--blue-d);margin:.5rem 0 .7rem;line-height:1.45">%s</h2>
      <p style="color:var(--muted-t)">بدأ الفرع بمجموعة صغيرة من الشباب جمعهم هدف واحد: أن تصل الرعاية الطبية إلى كل محتاج. ومع كل قافلة كبر الفريق وتنوعت لجانه. (نص تجريبي)</p>
      <ul class="tl">
        <li><b>2018</b> أول قافلة طبية</li>
        <li><b>2020</b> انطلاق غيث</li>
        <li><b>2023</b> إطلاق غراس وجوار</li>
        <li><b>2026</b> أكثر من 100 قافلة</li>
      </ul>
    </div>
    <div class="media rv d1">%s
      <div class="exp"><b>+100</b><span>قافلة منذ البداية (تجريبي)</span></div>
    </div>
  </div>
</section>""" % (SLOGAN, ph(3, "heart"))

    vision = """<section class="sec-alt">
  <div class="container">
    <div class="svc-g" style="grid-template-columns:repeat(2,1fr)">
      <div class="svc rv"><span class="ic">%s</span><h3>رؤيتنا</h3><p>مجتمع صحي واعٍ، يصل إليه العطاء الطبي المنظم والمستدام.</p></div>
      <div class="svc rv d1"><span class="ic">%s</span><h3>رسالتنا</h3><p>رعاية طبية وتوعية صحية مجانية عبر شباب متطوع منظم، وقياس أثر بشفافية.</p></div>
    </div>
  </div>
</section>""" % (I["shield"], I["heart"])

    cmts = """<section>
  <div class="container">
    %s
    <div class="cmt-g">%s</div>
  </div>
</section>""" % (s_head("فريق العمل", "لجان الفرع", "ست لجان متكاملة تعمل على مدار العام.", center=True), committees())

    return (p_hero("عن الفرع", "عن الفرع", "من نحن، وكيف نعمل، وكيف تتواصل معنا.")
            + story + vision + cmts + contact())
