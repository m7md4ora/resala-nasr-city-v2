# -*- coding: utf-8 -*-
from common import I, p_hero, s_head


def amounts():
    data = [("100 جنيه", "100 جنيه"), ("250 جنيه", "250 جنيه"), ("500 جنيه", "500 جنيه"),
            ("1000 جنيه", "1000 جنيه"), ("تبرع عيني", "تبرع عيني"), ("كفالة قافلة", "كفالة قافلة")]
    return '<div class="amt-g">' + "".join(
        '<button type="button" class="amt%s" data-val="%s">%s</button>' % (" on" if i == 1 else "", v, lbl)
        for i, (lbl, v) in enumerate(data)) + "</div>"


def ways():
    data = [
        ("org", "تحويل بنكي", "XXXX XXXX XXXX (بيانات تجريبية)"),
        ("phone", "محفظة إلكترونية", "01X XXXX XXXX (رقم تجريبي)"),
        ("pin", "تبرع حضوري", "في مقر الفرع (عنوان تجريبي)"),
    ]
    return '<div class="way-g">' + "".join(
        '<div class="svc rv d%d"><span class="ic">%s</span><h3>%s</h3><p>%s</p></div>'
        % (i + 1, I[ic], t, d) for i, (ic, t, d) in enumerate(data)) + "</div>"


def form():
    opts = ["100 جنيه", "250 جنيه", "500 جنيه", "1000 جنيه", "تبرع عيني", "كفالة قافلة"]
    options = "<option>اختر</option>" + "".join("<option>%s</option>" % o for o in opts)
    return """<section>
  <div class="container" style="max-width:860px">
    <form class="form rv" data-demo>
      <h3>سجّل تبرعك</h3>
      <p class="sub">اترك بياناتك وسنتواصل معك لإتمام التبرع. نموذج تجريبي — لا يتم إرسال أي بيانات حاليًا.</p>
      <div class="f-row">
        <div class="f-field"><label>الاسم <i>*</i></label><input type="text" required></div>
        <div class="f-field"><label>رقم الهاتف <i>*</i></label><input type="tel" required dir="ltr"></div>
      </div>
      <div class="f-row">
        <div class="f-field"><label>البريد الإلكتروني <i>*</i></label><input type="email" required dir="ltr"></div>
        <div class="f-field"><label>نوع التبرع أو المبلغ <i>*</i></label><select name="type" required>%s</select></div>
      </div>
      <div class="f-field"><label>ملاحظات</label><textarea></textarea></div>
      <button class="btn btn-red" type="submit">سجّل تبرعي</button>
      <p class="note">%s بيانات المتبرعين لا تُعرض علنًا. (نموذج تجريبي)</p>
    </form>
  </div>
</section>""" % (options, I["shield"].replace("<svg ", '<svg width="14" height="14" ', 1))


def render():
    return (p_hero("تبرع", "تبرعك يصل إلى قافلة", "كل تبرع يتحول إلى كشف وتحليل ودواء لمن يحتاج إليه. نعرض التفاصيل والأرقام بشفافية.")
            + """<section><div class="container" style="max-width:920px">
      %s
      %s
      <p style="text-align:center;color:var(--muted-t);font-size:.85rem">بيانات التحويل الرسمية تُضاف عند الإطلاق.</p>
      <p style="text-align:center;margin-top:.6rem">تقرير شفافية سنوي يوضح أوجه الصرف: <a class="s-link" href="impact.html">اطّلع على التقارير %s</a></p>
    </div></section>""" % (s_head("ساهم", "اختر نوع التبرع", center=True), amounts(), I["arrow"])
            + "<section class=\"sec-alt\"><div class=\"container\">%s%s</div></section>"
            % (s_head("الطرق المتاحة", "طرق التبرع", center=True), ways())
            + form())
