# قاعدة البيانات

## القرار: PostgreSQL

بنستخدم PostgreSQL 19، وهو شغال فعلًا في الـ Docker setup.

- **البيانات مترابطة:** عميل له أوردرات، والأوردر فيه أصناف، والصنف بيربط كاتيجوري بفاريشن.
- **الأوردر والمخزون لازم ينجحوا أو يفشلوا مع بعض:** الـ transactions بتضمن إن مفيش أوردر من غير خصم ولا خصم من غير أوردر.
- **القاعدة نفسها بتحمي البيانات:** مثلًا `CHECK` بيمنع المخزون ينزل تحت الصفر حتى لو في غلطة في الكود.
- **الإحصائيات** بتطلع باستعلامات على نفس البيانات.

الوصول للقاعدة عن طريق Prisma ORM، والسبب في [architecture.md](architecture.md). الـ schema الفعلي في `server/src/data/contract.prisma`، وفيه الجداول اللي اتنفذت لحد دلوقتي، والملف ده بيشرح القرارات.

## الدومينز

| الدومين | الجداول |
| --- | --- |
| المستخدمين والدخول | `users`، `sessions` |
| الكتالوج | `categories`، `variants`، `products` |
| المخزون | `stock_movements`، مع الرصيد الحالي في `products.stock_grams` |
| الأوردرات | `orders`، `order_items` |
| الإعدادات | `store_settings`، `delivery_areas` |

الإحصائيات مالهاش جداول، وبتتحسب من الأوردرات والمخزون.

## الـ ERD

`categories` و`variants` قايمتين مستقلتين، وكل صف في `products` هو تركيبة منهم زي «أنجس مفروم»، بسعرها ومخزونها.

```mermaid
erDiagram
  users ||--o{ sessions : "logs in"
  users ||--o{ orders : places
  users ||--o{ stock_movements : records
  categories ||--o{ products : "combined in"
  variants ||--o{ products : "combined in"
  products ||--o{ order_items : "ordered in"
  products ||--o{ stock_movements : "stock changes"
  orders ||--|{ order_items : contains
  orders |o--o{ stock_movements : causes

  users {
    integer id PK
    text name
    text email UK
    text phone "nullable, customers only"
    text password_hash
    text role "customer | admin"
    timestamptz created_at
  }

  sessions {
    text token_hash PK
    integer user_id FK
    timestamptz expires_at
    timestamptz created_at
  }

  categories {
    integer id PK
    text name UK
    integer sort_order
  }

  variants {
    integer id PK
    text name UK
    integer sort_order
  }

  products {
    integer id PK
    integer category_id FK "UK with variant_id"
    integer variant_id FK "UK with category_id"
    text description "nullable"
    text image_url "nullable"
    integer price_per_kg_piasters
    integer stock_grams
    boolean is_active
    timestamptz created_at
  }

  orders {
    integer id PK
    integer user_id FK
    uuid request_id UK
    text status
    text contact_phone
    text delivery_area_name
    text delivery_address
    text notes "nullable"
    integer delivery_fee_piasters
    integer total_piasters
    timestamptz created_at
  }

  order_items {
    integer id PK
    integer order_id FK
    integer product_id FK
    text category_name
    text variant_name
    integer price_per_kg_piasters
    integer ordered_weight_grams
    integer actual_weight_grams "nullable"
    integer line_total_piasters
  }

  stock_movements {
    integer id PK
    integer product_id FK
    integer user_id FK
    integer order_id FK "nullable"
    integer change_grams
    text reason
    timestamptz created_at
  }

  store_settings {
    integer id PK "always 1"
    integer delivery_fee_piasters "nullable until set"
    text contact_phone "nullable until set"
    boolean orders_open
  }

  delivery_areas {
    integer id PK
    text name UK
  }
```

## قرارات التصميم

1. **الوزن بالجرام والفلوس بالقرش، أرقام صحيحة:** كيلو وربع = `1250`، و400 جنيه = `40000`. كده مفيش أخطاء كسور عشرية. التحويل لكيلو وجنيه بيحصل وقت العرض.
2. **الأسماء والأسعار متكررة في `order_items` عن قصد:** دي نسخة من وقت الطلب، عشان الأوردر القديم ما يتغيرش لما الكتالوج يتغير.
3. **الرصيد والحركات مع بعض:** `stock_grams` للقراءة السريعة، و`stock_movements` للتاريخ. الاتنين بيتكتبوا في نفس الـ transaction، ومجموع الحركات لازم يساوي الرصيد.
4. **الخصم بشرط:** التحديث بيحصل بس لو `stock_grams >= الوزن المطلوب`، فطلبين في نفس اللحظة ما يبيعوش نفس الكمية.
5. **وزنين في `order_items`:** `ordered_weight_grams` ما بيتغيرش، و`actual_weight_grams` فاضي لحد التقطيع. `line_total_piasters` و`orders.total_piasters` بيتحسبوا على المطلوب في الأول، وبيتحدثوا على الفعلي مع التسجيل. `orders.total_piasters` فيه رسم التوصيل كمان. الإجمالي بيبقى نهائي لما كل الأصناف تتوزن.
6. **السيرفر بيخزن hash بس:** للباسورد ولـ token الجلسة. التفاصيل في [auth.md](auth.md).
7. **المنطقة والرسم ورقم التواصل نسخة على الأوردر:** فمفيش foreign key لـ `delivery_areas`، والمنطقة تتمسح من غير ما تأثر على أوردر قديم.
8. **`request_id` لكل محاولة طلب:** لو العميل بعت نفس الطلب مرتين بسبب النت، القاعدة بتمنع أوردر تاني.

## الـ constraints

| الجدول | القيد |
| --- | --- |
| `users` | `role` واحدة من `customer`، `admin` |
| `categories` و`variants` | الاسم ما يتكررش |
| `products` | `category_id` مع `variant_id` ما يتكرروش، و`stock_grams >= 0`، و`price_per_kg_piasters > 0` |
| `orders` | `status` واحدة من `new`، `preparing`، `out_for_delivery`، `delivered`، `cancelled` |
| `orders` | `request_id` ما يتكررش، و`delivery_fee_piasters >= 0` |
| `store_settings` | صف واحد بس، والرسم فاضي أو صفر أو أكبر |
| `delivery_areas` | الاسم ما يتكررش |
| `order_items` | `ordered_weight_grams > 0`، و`actual_weight_grams` فاضي أو أكبر من صفر |
| `stock_movements` | `change_grams` مش صفر، و`reason` واحدة من `restock`، `waste`، `correction`، `sale`، `weight_adjustment`، `order_cancelled` |
| الـ foreign keys | المسح ممنوع لو في بيانات مربوطة، ما عدا `sessions` بتتمسح مع المستخدم |

حد الـ 250 جرام مش موجود هنا لأنه قاعدة بيزنس ممكن تتغير، ومكانه السيرفر.

## شروط القبول

- [ ] الـ migrations بتعمل كل الجداول والقيود اللي فوق على قاعدة فاضية.
- [x] محاولة تنزيل المخزون تحت الصفر بـ SQL مباشر بتترفض.
- [ ] مجموع `change_grams` لكل صنف بيساوي `stock_grams` بعد وارد وبيع وفرق وزن وإلغاء.
- [x] مسح كاتيجوري أو فاريشن مربوط بيها أصناف بيترفض.
- [x] إضافة نفس الكاتيجوري مع نفس الفاريشن مرتين بتترفض.
