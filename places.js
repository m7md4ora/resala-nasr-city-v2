/* بيانات «الأماكن اللي وصلنالها» — منفصلة عن كود العرض.
   قاعدة ثابتة: ممنوع اختراع قرى أو أرقام. أي قيمة غير موثقة = null وتظهر «قيد التحديث».
   لإضافة محافظة/قرية/سنة: أضف عنصرًا هنا فقط، أو املأ تبويب «الأماكن» في الشيت.
   الإحداثيات: مراكز المحافظات المعروفة جغرافيًا (lat, lng). */
window.GLOBE_PLACES = [
  { gov: 'الغربية', lat: 30.79, lng: 31.00, convoys: null, villages: null, beneficiaries: null },
  { gov: 'الجيزة', lat: 30.01, lng: 31.21, convoys: null, villages: null, beneficiaries: null },
  { gov: 'الفيوم', lat: 29.31, lng: 30.84, convoys: null, villages: null, beneficiaries: null },
  { gov: 'المنيا', lat: 28.11, lng: 30.75, convoys: null, villages: null, beneficiaries: null },
  { gov: 'قنا', lat: 26.16, lng: 32.73, convoys: null, villages: null, beneficiaries: null },
  { gov: 'أسوان', lat: 24.09, lng: 32.90, convoys: null, villages: null, beneficiaries: null }
];
window.GLOBE_META = { title: 'الأماكن اللي وصلنالها', subtitle: 'أثر يمتد.. وخير يوصل لكل مكان', pending: 'قيد التحديث' };
