# قواعد الباك اند

السيرفر متقسم 4 طبقات، وكل طبقة لها فولدر في `server/src` ومسؤولية واحدة.

```mermaid
flowchart TD
  routes["routes<br/>HTTP"] --> services["services<br/>قواعد البيزنس"]
  services --> repositories["repositories<br/>الوصول للبيانات"]
  repositories --> data["data<br/>Prisma"]
  data --> db[("PostgreSQL")]
```

| الطبقة | بتعمل إيه | ممنوع فيها |
| --- | --- | --- |
| `routes/` | الـ path، والتأكد من شكل الطلب، والصلاحية، وكود الرد | قواعد بيزنس، أو أي وصول للبيانات |
| `services/` | قواعد `product.md` و`auth.md`، وتحديد حدود الـ transaction | `req` و`res`، أو أي import من Prisma |
| `repositories/` | قراءة وكتابة البيانات، بأسماء واضحة زي `deductStock` | قرارات بيزنس |
| `data/` | الـ schema والـ client بتاع Prisma | أي منطق |

```
server/
  migrations/          الـ migrations اللي Prisma بيولدها
  prisma.config.ts
  src/
    index.ts           تشغيل السيرفر وقفله
    app.ts             تجميع الـ routes والـ middleware
    routes/            products.routes.ts
    services/          products.service.ts
    repositories/      products.repository.ts، transaction.ts
    data/              contract.prisma، والملفات المولدة منه، وdb.ts
    middleware/        الدخول والصلاحيات والأخطاء
    errors.ts          أخطاء البيزنس بأكوادها
```

كل دومين له ملف بنفس الاسم في كل طبقة محتاجها: `products` (ومعاه الكاتيجوريز والفاريشنز) و`stock` و`orders` و`settings` و`auth` و`stats` و`health`. الأوامر اللي بتتشغل بالإيد على السيرفر في `src/scripts/`، وبتنادي الـ services زي الـ routes.

## القواعد

1. **الاتجاه لتحت بس:** كل طبقة بتستورد من اللي تحتها مباشرة، ومن غير ما تنط طبقة. حتى العملية البسيطة بتعدي على الـ service.
2. **الـ transaction بيقررها الـ service:** بينادي `runInTransaction` من `repositories/transaction.ts`، وبيمرر الـ transaction للـ repositories.
3. **شكل الطلب غير قاعدة البيزنس:** الـ route بيتأكد بـ Zod إن الوزن رقم صحيح. والـ service بيتأكد إنه 250 جرام على الأقل.
4. **الأخطاء:** الـ service بيرمي خطأ بكود زي `OUT_OF_STOCK`، والـ middleware بيحوله لرد HTTP. تفاصيل الأخطاء غير المتوقعة بتروح للـ logs بس، ومن غير بيانات حساسة.
5. **التحديثات المتزامنة بشرط:** خصم المخزون وتغيير الحالة بيحطوا الشرط جوه نفس الـ update وبيراجعوا عدد الصفوف اللي اتغيرت. ممنوع نقرا القيمة وبعدين نكتبها.
6. **القيود في الـ schema:** `@unique` و`@@check` والـ foreign keys هي خط الدفاع الأخير، والـ service هو اللي بيدي رسالة واضحة.
7. **الـ SQL المباشر:** في الـ repositories بس، ولما Prisma ما يقدرش يعبر عن الاستعلام زي بعض الإحصائيات، وبـ parameters دايمًا.

## الـ migrations

1. عدل `contract.prisma`.
2. ولد ملفات الـ contract، وبعدها ولد الـ migration باسم واضح.
3. راجع الـ SQL قبل التنفيذ. Prisma بينفذ الأوامر اللي بتمسح بيانات من غير ما يسأل.
4. كل الملفات المولدة بتدخل الـ git، ومعاها `migrations/app/refs/db.json`. منه Prisma بيعرف الـ migration الجديدة هتكمل على إيه. لو ظهر تحذير `MIGRATION.PLAN_ORIGIN_FORKS`، امسح الـ migration اللي لسه متولدة، وشغل `npx prisma db migrate`، وولدها تاني.
5. الـ migration اللي اتنشرت ما بتتعدلش. التصحيح في migration جديدة.
6. لازم النسخة القديمة من الكود تفضل شغالة بعد الـ migration: نضيف في نشر، ونشيل القديم في نشر بعد نشر ناجح.
7. الـ migration اللي بتستنى جدول مشغول أكتر من 10 ثواني بتقف وتفشل، عشان ما توقفش الموقع وراها. النشر يتعاد في وقت أهدى.

## الاختبارات

- `npm test` بـ `node:test`، على PostgreSQL حقيقي وقاعدة مؤقتة.
- الـ services هي الأهم: كل قاعدة بيزنس لها اختبار نجاح واختبار رفض.
- أي endpoint محمي له اختبار 401 واختبار 403.
