# -*- coding: utf-8 -*-
from common import I, p_hero, s_head


def logos():
    data = [("م", "مؤسسة النور الخيرية"), ("ش", "شركة الشفاء للأدوية"), ("م", "مجموعة الأمل التجارية"),
            ("ج", "جامعة المستقبل"), ("ب", "بنك التنمية"), ("ص", "صيدليات الصحة")]
    return '<div class="pl-g">' + "".join(
        '<div class="pl rv d%d"><i>%s</i>%s</div>' % (i % 3 + 1, ch, name)
        for i, (ch, name) in enumerate(data)) + "</div>"


def ways():
    data = [
        ("med", "رعاية قافلة طبية", "تغطية تكلفة قافلة كاملة مع إبراز اسم المؤسسة."),
        ("heart", "دعم مادي أو عيني", "أدوية ومستلزمات أو دعم مالي يصل مباشرة إلى القوافل."),
        ("lab", "مشاركة طبية أو معملية", "فريق طبي أو أجهزة وتحاليل باسم مؤسستك."),
    ]
    return '<div class="way-g">' + "".join(
        '<div class="svc rv d%d"><span class="ic">%s</span><h3>%s</h3><p>%s</p></div>'
        % (i + 1, I[ic], t, d) for i, (ic, t, d) in enumerate(data)) + "</div>"


def form():
    opts = ["رعاية قافلة", "دعم مادي", "دعم عيني", "شراكة طبية", "أخرى"]
    options = "<option>اختر</option>" + "".join("<option>%s</option>" % o for o in opts)
    return """<section class="sec-alt">
  <div class="container" style="max-width:820px">
    <form class="form rv" data-demo>
      <h3>استفسار شراكة</h3>
      <p class="sub">نموذج تجريبي — لا يتم إرسال أي بيانات حاليًا.</p>
      <div class="f-row">
        <div class="f-field"><label>اسم الشركة <i>*</i></label><input type="text" required></div>
        <div class="f-field"><label>الشخص المسؤول <i>*</i></label><input type="text" required></div>
      </div>
      <div class="f-row">
        <div class="f-field"><label>رقم الهاتف <i>*</i></label><input type="tel" required dir="ltr"></div>
        <div class="f-field"><label>البريد الإلكتروني <i>*</i></label><input type="email" required dir="ltr"></div>
      </div>
      <div class="f-field"><label>نوع الشراكة <i>*</i></label><select required>%s</select></div>
      <div class="f-field"><label>ملاحظات</label><textarea></textarea></div>
      <button class="btn btn-blue" type="submit">أرسل طلب الشراكة</button>
      <p class="note">%s بيانات الشركاء لا تُعرض علنًا. (نموذج تجريبي)</p>
    </form>
  </div>
</section>""" % (options, I["shield"].replace("<svg ", '<svg width="14" height="14" ', 1))


def render():
    return (p_hero("شراكات", "شراكات تصنع أثرًا", "رعاية وتعاون مع تقارير أثر واضحة وتوثيق لحضور الشريك.")
            + "<section><div class=\"container\">%s%s<p style=\"text-align:center;color:var(--muted-t);font-size:.85rem;margin-top:1.2rem\">أسماء الشركاء افتراضية للعرض.</p></div></section>"
            % (s_head("معًا", "شركاؤنا", "مؤسسات تساند قوافلنا وتصنع الفرق معنا.", center=True), logos())
            + "<section class=\"sec-alt\" style=\"padding-top:0\"><div class=\"container\" style=\"padding-top:4.6rem\">%s%s</div></section>"
            % (s_head("كيف تشارك", "طرق الشراكة", "ثلاث طرق رئيسية لتشارك بها مؤسستك.", center=True), ways())
            + form())
