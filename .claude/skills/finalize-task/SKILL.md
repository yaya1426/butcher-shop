---
name: finalize-task
description: Release a verified task in the كيلو وربع butcher shop - final build, type, leak and code review checks, merge to main, then confirm the live site on Hostinger - and move it to Published. Merging deploys to production, so only the user starts this.
argument-hint: "[رقم التاسك، زي T01]"
disable-model-invocation: true
---

# إنهاء ونشر تاسك

المرج على `main` بينشر على الـ production تلقائيًا، فالسكيل دي آخر بوابة قبل العميل. تشغيل المستخدم لها هو موافقته على push الـ branch، والمرج على `main`، وتحديث التراكر بعد النشر. أي حاجة تانية على الـ production محتاجة سؤال. التاسك: $ARGUMENTS

لو الرقم مش مكتوب، خد التاسك اللي حالتها Verified. لو في أكتر من واحدة، اسأل.

## 1. البوابة

كمل بس لو كل ده متحقق، وإلا اقف وقول الناقص:

- الحالة Verified، وكل شروط «قبل النشر» عليها `[x]`.
- انت على الـ branch بتاع التاسك، ومفيش تعديلات مش متسجلة.
- الـ branch محدث بآخر `main`. لو التحديث غير كود التاسك أو عمل conflict، أعد فحص اللي اتأثر.

## 2. المراجعة الأخيرة

**الفحوصات:** شغل مع بعض في `store` و`admin` و`server`: `npm ci` ثم `typecheck` ثم `lint` ثم `build`، و`npm test` في السيرفر. وابني الـ images النهائية.

**مفيش حاجة بتسرب:**

- أسرار: دور في الـ diff وتاريخ الـ branch وناتج الـ build على باسوردات وtokens ومفاتيح و`.env` وبيانات شخصية. الريبو والـ logs بتاعة GitHub Actions public. لو لقيت سر، اقف: مسحه من آخر commit مش كفاية، لازم يتغير.
- بيانات: رد الـ API والـ logs ما فيهومش `password_hash` أو tokens أو بيانات عميل تاني.
- موارد: كل اتصال أو timer أو listener بيتفتح، بيتقفل.

**كود ريفيو:** راجع `git diff main...HEAD` كله كقطعة واحدة على `docs/backend.md` و`docs/frontend.md` والمواصفات، بمنهجية `/verify-task`. خلي subagent جديد يعمله لو الكود اتكتب أو اتفحص في نفس المحادثة. وراجع الـ migrations سطر سطر: النسخة اللايف هتفضل شغالة بعدها؟ في بيانات بتتمسح؟

لو في مشكلة حقيقية، ما تمرجش. رجع الحالة لـ In Progress بالسبب، وقول المشكلة. أي migration بتمسح بيانات محتاجة موافقة صريحة من المستخدم الأول.

## 3. المرج

1. اعمل push للـ branch، وافتح PR على `main` بالإنجليزي: إيه اللي اتغير، وليه، واتجرب إزاي.
2. استنى فحوصات الـ PR (`gh pr checks --watch`). لو فشلت، اقرا الـ log وصلح السبب. ما تعديش فحص وما تقفلوش.
3. لما كله ينجح، امرج بـ merge commit، واتأكد إن اللي اتمرج هو نفس الـ commit اللي اتراجع (`gh pr merge --merge --match-head-commit <sha>`).

## 4. اتأكد من الموقع اللايف

نجاح المرج مش معناه إن النسخة طلعت.

1. تابع الـ workflow بتاع الـ merge commit لحد ما job النشر يخلص: هات رقمه بـ `gh run list --workflow ci-cd.yml --commit <merge-sha>`، وبعدها `gh run watch <run-id> --exit-status`. من غير `--exit-status` النشر الفاشل بيبان ناجح.
2. هات الدومينات: `gh variable get STORE_DOMAIN --env production` و`ADMIN_DOMAIN`.
3. شغل `./deploy/smoke-test.sh "$STORE_DOMAIN" "$ADMIN_DOMAIN"`.
4. جرب شروط «بعد النشر» واحد واحد على اللينك الحقيقي. لو في UI، افتح الصفحة في المتصفح على الموبايل والكمبيوتر، واتأكد إن الـ feature ظاهرة وشغالة وإن الـ console نضيف.
5. لو محتاج تتأكد من السيرفر نفسه، الأوامر في README المشروع، للقراءة بس.

على الـ production اقرا بس. ما تعملش أوردرات أو أصناف أو حسابات تجريبية من غير موافقة. ولو صفحة محتاجة باسورد، المستخدم هو اللي يدخله.

**لو النشر فشل أو الموقع فيه مشكلة:** قول ده فورًا وبوضوح، واتأكد إيه النسخة اللي شغالة. `deploy.sh` بيرجع النسخة القديمة لو الجديدة ما اشتغلتش، لكن ما بيرجعش قاعدة البيانات. ما تصلحش بالإيد على السيرفر. اقترح revert أو إصلاح، واستنى القرار. الرجوع لـ In Progress بالسبب يتسجل في commit لملفات `docs` بس على `main`، والإصلاح بيبدأ من `/implement-task` على branch جديد.

## 5. الإنهاء

لما كل شروط «بعد النشر» تنجح:

1. على `main` محدثة، علم على الشروط، وحول الحالة لـ Published في الأماكن الثلاثة. السطر في السجل فيه رقم الـ merge commit واتأكدنا إزاي.
2. اعمل commit وpush لملفات `docs` بس. تعديل ملفات `.md` لوحدها ما بينشرش تاني.
3. امسح الـ branch اللي اتمرج، محليًا وعلى GitHub.

في التقرير: لينك الموقع، والـ PR، ورقم الـ commit، واللي اتجرب لايف، وأي حاجة ما اتجربتش.
