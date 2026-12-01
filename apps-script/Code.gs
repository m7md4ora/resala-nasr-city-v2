/**
 * لوحة نشر موقع قوافل طبية رسالة - فرع مدينة نصر (نسخة V2)
 * يستقبل منشورات من admin.html: يرفع الصور لمجلد درايف ويضيف صف في الشيت.
 *
 * خطوات النشر (مرة واحدة):
 * 1) script.google.com ← مشروع جديد ← الصق الكود ده.
 * 2) Settings (ترس) ← Script Properties ← أضف خاصية: ADMIN_PASSWORD = كلمة السر المتفق عليها.
 * 3) عدّل SHEET_ID و PARENT_FOLDER_ID بالأسفل لو لزم.
 * 4) Deploy ← New deployment ← Web app:
 *    - Execute as: Me (صاحب الحساب)
 *    - Who has access: Anyone
 * 5) انسخ رابط /exec وحطّه في admin.js في متغير ENDPOINT.
 *
 * الأمان: كلمة السر بتتفحص هنا (سيرفر) قبل أي كتابة. السكربت لا يقرأ ولا يمسح،
 * فقط ينشئ ملفات في مجلد المنشورات ويضيف صفوفًا في الشيت.
 */

var SHEET_ID = '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg';
var PARENT_FOLDER_ID = '10ggI6WOQhyaKFGJhwvILKjjMcdO-i7xO'; // مجلد "صور الموقع"
var POSTS_FOLDER_NAME = 'منشورات الموقع';

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents || '{}');
    if (!checkPass_(body.password)) return out_({ ok: false, error: 'auth' });
    if (body.action === 'ping') return out_({ ok: true });
    if (body.action !== 'publish') return out_({ ok: false, error: 'bad_action' });

    var folder = postsFolder_();
    var stamp = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH-mm');
    var title = (body.fields && body.fields.title || 'منشور').slice(0, 80);
    var sub = folder.createFolder(stamp + ' - ' + title);

    var photoIds = uploadAll_(sub, body.photos || []);
    var statId = body.stat ? uploadAll_(sub, [body.stat])[0] : '';

    var ss = SpreadsheetApp.openById(SHEET_ID);
    var id = '';
    if (body.target === 'convoy') id = addConvoy_(ss, body.fields, photoIds);
    else addNews_(ss, body.fields, photoIds, statId);

    return out_({ ok: true, id: id, folderUrl: sub.getUrl() });
  } catch (err) {
    return out_({ ok: false, error: String(err).slice(0, 180) });
  }
}

function checkPass_(p) {
  var real = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD') || '';
  return !!real && p === real;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}

function postsFolder_() {
  var parent = DriveApp.getFolderById(PARENT_FOLDER_ID);
  var it = parent.getFoldersByName(POSTS_FOLDER_NAME);
  return it.hasNext() ? it.next() : parent.createFolder(POSTS_FOLDER_NAME);
}

function uploadAll_(folder, arr) {
  var ids = [];
  for (var i = 0; i < arr.length; i++) {
    var data = arr[i];
    var base64 = data.indexOf(',') > -1 ? data.split(',')[1] : data;
    var blob = Utilities.newBlob(Utilities.base64Decode(base64), 'image/jpeg', 'photo-' + (i + 1) + '.jpg');
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    ids.push(file.getId());
  }
  return ids;
}

/* تبويب «الأخبار»: نشر؟ | التاريخ | التصنيف | العنوان | المكان | وصف قصير | صور القافلة | تصميم الإحصائيات | تجريبي؟ */
function addNews_(ss, f, photoIds, statId) {
  var sh = ss.getSheetByName('الأخبار');
  var cat = (f.prog && f.prog !== 'عام') ? f.prog + ' · ' + f.kind : f.kind;
  sh.appendRow([
    'نعم',
    f.date || '',
    cat,
    f.title || '',
    f.place || '',
    f.desc || '',
    photoIds.join('\n'),
    statId || '',
    'لا'
  ]);
}

/* تبويب «القوافل»: منشور؟ | رقم | التاريخ | الوقت | العنوان | المكان | رابط الخريطة | الوصف | الخدمات | البرنامج | الفريق | رابط التسجيل | تجريبي؟ | شعارات الشركاء */
function addConvoy_(ss, f, photoIds) {
  var sh = ss.getSheetByName('القوافل');
  var id = 'c' + Utilities.formatDate(new Date(), 'Africa/Cairo', 'MMddHHmm');
  var desc = f.desc || '';
  if (photoIds.length) desc = desc; // الصور بتتربط بصفحة القافلة عبر تبويب الأخبار عند الحاجة
  sh.appendRow([
    'نعم',
    id,
    f.date || '',
    f.time || '',
    f.title || '',
    f.place || '',
    f.map || '',
    desc,
    f.services || '',
    f.program || '',
    f.team || '',
    f.reg || '',
    'لا',
    ''
  ]);
  return id;
}
