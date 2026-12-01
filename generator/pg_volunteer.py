# -*- coding: utf-8 -*-
from common import I, p_hero, s_head
from pg_about import committees

AREAS = [
    ("med", "العمل الميداني في القوافل"),
    ("org", "التنظيم وإدارة الحضور"),
    ("media", "التصوير والتصميم والمحتوى"),
    ("lab", "الدعم الطبي والمعملي"),
    ("users", "التواصل مع الشركاء"),
    ("cal", "إدارة الفعاليات"),
]

TESTIMONIALS = [
    ("أ", "انضممت إلى الفرع دون أن أعرف أحدًا، فاكتسبت أصدقاء وخبرة في التنظيم لم أكن لأجدها في مكان آخر.", "أحمد س.", "طالب هندسة"),
    ("م", "أجمل ما في التجربة أن ترى أثر عملك على وجوه الناس يوم القافلة. لقد غيّرت نظرتي إلى التطوع.", "منى ع.", "صيدلانية"),
    ("س", "اللجان منظمة والجميع يساعد الجميع. بدأت في لجنة الإعلام وأصبحت مسؤولة لجنة.", "سارة م.", "طالبة إعلام"),
]


def form():
    opts = ["اللجنة الطبية", "لجنة المعامل", "لجنة الميديا والدعاية", "لجنة الموارد البشرية", "لجنة التنظيم", "لجنة الدعم اللوجستي"]
    options = "<option>اختر</option>" + "".join("<option>%s</option>" % o for o in opts)
    return """<section>
  <div class="container" style="max-width:860px">
    <form class="form rv" data-demo>
      <h3>قدّم الآن</h3>
      <p class="sub">املأ البيانات وسنتواصل معك. نموذج تجريبي — لا يتم إرسال أي بيانات حاليًا.</p>
      <div class="f-row">
        <div class="f-field"><label>الاسم بالكامل <i>*</i></label><input type="text" required></div>
        <div class="f-field"><label>رقم الهاتف <i>*</i></label><input type="tel" required dir="ltr"></div>
      </div>
      <div class="f-row">
        <div class="f-field"><label>البريد الإلكتروني <i>*</i></label><input type="email" required dir="ltr"></div>
        <div class="f-field"><label>المنطقة <i>*</i></label><input type="text" required placeholder="مثال: الحي العاشر"></div>
      </div>
      <div class="f-row">
        <div class="f-field"><label>اللجنة أو الدور المطلوب <i>*</i></label><select required>%s</select></div>
        <div class="f-field"><label>أوقات التفرغ <i>*</i></label><input type="text" required placeholder="مثال: الجمعة والسبت"></div>
      </div>
      <div class="f-field"><label>ملاحظات</label><textarea></textarea></div>
      <button class="btn btn-red" type="submit">أرسل طلب الانضمام</button>
      <p class="note">%s بيانات المتطوعين لا تُعرض علنًا. (نموذج تجريبي)</p>
    </form>
  </div>
</section>""" % (options, I["shield"].replace("<svg ", '<svg width="14" height="14" ', 1))


def render():
    areas = '<div class="svc-g" style="grid-template-columns:repeat(3,1fr)">' + "".join(
        '<div class="svc rv d%d"><span class="ic">%s</span><h3>%s</h3></div>'
        % (i % 3 + 1, I[ic], t) for i, (ic, t) in enumerate(AREAS)) + "</div>"
    tsts = '<div class="tst-g">' + "".join(
        '<div class="tst rv d%d"><q>%s</q><div class="who"><i>%s</i><div><b>%s</b><span>%s — رأي افتراضي</span></div></div></div>'
        % (i + 1, q, ch, name, role) for i, (ch, q, name, role) in enumerate(TESTIMONIALS)) + "</div>"
    return (p_hero("تطوّع معنا", "لا يلزم أن تكون طبيبًا لتصنع فرقًا.", "اختر لجنتك وقدّم طلبك في دقيقة، وسنتواصل معك.")
            + "<section><div class=\"container\">%s%s</div></section>"
            % (s_head("مجالات العمل", "مجالات التطوع", "ستة مجالات تستوعب كل المواهب.", center=True), areas)
            + "<section class=\"sec-alt\"><div class=\"container\">%s<div class=\"cmt-g\">%s</div></div></section>"
            % (s_head("اختر فريقك", "اللجان", "تعرّف على لجان الفرع الست قبل التقديم.", center=True), committees())
            + form()
            + "<section class=\"sec-alt\"><div class=\"container\">%s%s</div></section>"
            % (s_head("قالوا عن التطوع", "آراء المتطوعين", "تجارب افتراضية تحاكي آراء متطوعينا.", center=True), tsts))
