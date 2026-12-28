# كيلو وربع

متجر أونلاين لبيع اللحمة بأنواعها. «كيلو وربع» هو اسم البراند، و`butcher-shop` هو اسم فولدر المشروع.

المشروع لسه في البداية: الهيكل جاهز وفاضي، وتفاصيل البيزنس والـ features لسه هتتحدد.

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

## فحص الكود

في كل فولدر من الثلاثة:

```bash
npm run typecheck
npm run lint
npm run build
```

## الاستضافة على Hostinger

محتاج VPS عليه Docker Manager. الملف المستخدم هو `docker-compose.yml`.

Hostinger ما بيبنيش الـ images، فلازم تتبني وتترفع على registry (زي GitHub Container Registry) قبل الـ deploy. لكل جزء من `store` و`admin` و`server`:

```bash
docker build --platform linux/amd64 --push -t ghcr.io/USERNAME/butcher-shop-store:latest ./store
```

بعدها في Docker Manager:

1. أضف محتوى `docker-compose.yml`، أو الرابط المباشر للملف.
2. أضف الـ environment variables الموجودة في `.env.example`. المطلوب منها `POSTGRES_PASSWORD` و`IMAGE_PREFIX`.

المتجر بيفتح على port 80 والـ admin على 8080. السيرفر وقاعدة البيانات مش مفتوحين على الإنترنت.

قبل الإطلاق الفعلي لازم دومين و HTTPS، وتسجيل دخول للـ admin.
