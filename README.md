# كيلو وربع

متجر أونلاين لبيع اللحمة بأنواعها. «كيلو وربع» هو اسم البراند، و`butcher-shop` هو اسم فولدر المشروع.

المشروع لسه في البداية: الهيكل جاهز وفاضي. مواصفات المنتج والقرارات التقنية في [`docs`](docs/README.md).

## الهيكل

| الجزء | الدور | التقنية | العنوان أثناء التطوير |
| --- | --- | --- | --- |
| `store` | المتجر اللي العميل بيشوفه | React + Vite | http://localhost:5173 |
| `admin` | إدارة المتجر: المنتجات والكتالوج | React + Vite | http://localhost:5174 |
| `server` | الـ API اللي بيستخدمه الـ store والـ admin | Express | http://localhost:3000 |
| `db` | قاعدة البيانات | PostgreSQL 19 | `localhost:5433` |

كل الكود TypeScript. أي request من الـ store أو الـ admin يبدأ بـ `/api` بيتحوّل للسيرفر، والسيرفر بس هو اللي بيكلّم قاعدة البيانات.

## التطوير

```bash
docker compose -f docker-compose.dev.yml up
```

أي تعديل في الكود بيظهر على طول. بعد إضافة package جديدة، اعمل restart للـ service بتاعتها:

```bash
docker compose -f docker-compose.dev.yml restart server
```

### تغيير شكل قاعدة البيانات

في التطوير، السيرفر بيطبق الـ migrations الموجودة كل ما الـ service بتاعته تبدأ. لو ما قدرش، بيكتب `WARNING` في الـ logs ويكمل. لعمل migration جديدة، عدّل `server/src/data/contract.prisma`، وبعدها بالترتيب:

```bash
docker compose -f docker-compose.dev.yml exec server npx prisma contract emit
```

```bash
docker compose -f docker-compose.dev.yml exec server npx prisma migration plan --name add_something
```

راجع الـ SQL اللي ظهر، وبعدها طبقها:

```bash
docker compose -f docker-compose.dev.yml exec server npx prisma db migrate
```

كل الملفات اللي اتغيرت في `server/migrations` و`server/src/data` بتدخل الـ git. القواعد في [`docs/backend.md`](docs/backend.md).

### حساب الأدمن

الأدمن بيدخل بالإيميل والباسورد، ومفيش صفحة بتعمل حساب أدمن. الأمر ده بيعمله، وبيسأل عن الباسورد من غير ما يظهر:

```bash
docker compose -f docker-compose.dev.yml exec server node src/scripts/create-admin.ts --name "الاسم" --email "name@example.com"
```

لو الإيميل موجود، نفس الأمر بيخليه أدمن بالباسورد الجديد وبيقفل كل جلساته. وده الحل لو الأدمن نسي الباسورد.

## فحص الكود

في كل فولدر من الثلاثة:

```bash
npm run typecheck
npm run lint
npm run build
```

اختبارات السيرفر محتاجة PostgreSQL، فبتتشغل جوه بيئة التطوير. بتعمل قاعدة مؤقتة وتمسحها، وبيانات التطوير ما بتتأثرش:

```bash
docker compose -f docker-compose.dev.yml exec server npm test
```

## النشر على Hostinger

كل push على `main` بيتنشر تلقائيًا على الـ VPS عن طريق GitHub Actions (`.github/workflows/ci-cd.yml`):

1. **فحص:** `typecheck` و`lint` لكل جزء، واختبارات السيرفر على PostgreSQL.
2. **تجربة:** بناء الـ images وتطبيق الـ migrations على قاعدة فاضية، وتشغيل المشروع كله في Docker، والتأكد إن المتجر والـ API وقاعدة البيانات شغالين.
3. **نشر:** رفع الـ images على GitHub Container Registry، وتحديث قاعدة البيانات ثم تشغيل النسخة الجديدة على الـ VPS بـ `deploy/deploy.sh`.
4. **تأكيد:** فحص الموقع الحقيقي من بره بعد النشر.

لو أي خطوة فشلت، النشر بيقف. ولو النسخة الجديدة ما اشتغلتش على السيرفر، النسخة اللي قبلها بترجع لوحدها. الـ pull request بيعمل الفحص والتجربة بس. تعديل ملفات `.md` لوحدها ما بيعملش نشر.

الـ rollback بيرجّع الكود، مش قاعدة البيانات. ولو عايز ترجع في commit فيه migration، رجّع الكود بس وسيب `server/migrations` وملفات `contract.*` زي ما هي، أو اعمل migration جديدة. لو اتمسحت، النشر هيقف لأن القاعدة أحدث من الكود. لو تحديث القاعدة نفسه فشل، ما بيسيبش أي تغيير، وتفاصيله في `/docker/butcher-shop/migrate.log` على السيرفر.

### على السيرفر

كل حاجة في `/docker/butcher-shop`. Caddy هو الوحيد المفتوح على الإنترنت (80 و443)، وبيطلّع شهادات HTTPS ويجددها لوحده.

الباسوردات اتولدت على السيرفر في أول نشر، وموجودة في `.env` هناك بس. الـ admin بيطلب اسم المستخدم `admin` وباسورد، ولعرضه:

```bash
ssh -i ~/.ssh/butcher_shop_deploy root@VPS_HOST "grep ^ADMIN_PASSWORD= /docker/butcher-shop/.env"
```

حساب الأدمن نفسه بيتعمل بالأمر ده، ومحتاج terminal عشان يسأل عن الباسورد:

```bash
ssh -t -i ~/.ssh/butcher_shop_deploy root@VPS_HOST 'cd /docker/butcher-shop && docker compose exec server node dist/scripts/create-admin.js --name "الاسم" --email "name@example.com"'
```

الـ logs بتاعة التطبيق في Docker Manager على hPanel، أو:

```bash
ssh -i ~/.ssh/butcher_shop_deploy root@VPS_HOST "cd /docker/butcher-shop && docker compose logs --tail 100"
```

### إعدادات GitHub

في environment اسمه `production`:

| الاسم | النوع | القيمة |
| --- | --- | --- |
| `VPS_SSH_KEY` | secret | المفتاح اللي GitHub بيدخل بيه على السيرفر |
| `VPS_HOST` | variable | عنوان السيرفر |
| `VPS_KNOWN_HOSTS` | variable | بصمة السيرفر، ناتج `ssh-keyscan` |
| `STORE_DOMAIN` | variable | دومين المتجر |
| `ADMIN_DOMAIN` | variable | دومين الـ admin |

### تغيير الدومين

1. وجّه الدومين الجديد للـ VPS بـ A record.
2. غيّر `STORE_DOMAIN` و`ADMIN_DOMAIN` في GitHub.
3. شغّل الـ workflow من تاب Actions.

قبل الإطلاق الفعلي لازم تسجيل دخول حقيقي للـ admin، وحماية الـ API بتاعته: الباسورد الحالي على صفحة الـ admin بس، و`/api` مفتوح من المتجر.
