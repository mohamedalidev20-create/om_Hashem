// ==========================================
// بيانات المنيو - عدّل الأسعار والأصناف من هنا فقط
// ==========================================

const U = id => `https://images.unsplash.com/photo-${id}?w=500&q=80`;
const IMG = {
  mahshi:   U('1606502714519-1a6e56a1e10f'),
  hawawshi: U('1628840042765-356cda07504e'),
  sandwich: U('1528735602780-2552fd46c7af'),
  tagine:   U('1544025162-8111335bd5b5'),
  tarb:     U('1600891964092-4316c288032e'),
  grill:    U('1555939594-58d7cb561ad1'),
  kofta:    U('1529692236671-f1f6cf9683ba'),
  chicken:  U('1598103442097-8b74394b95c6'),
  broast:   U('1626082927389-6cd097cdc6ec'),
  coleslaw: U('1625944230945-1b7dd2f5b6ec'),
  salad:    U('1512621776951-a57141f2eefd'),
  garlic:   U('1577906096429-f73c2c312435'),
  fries:    U('1573080496219-bb080dd4f877')
};

// الإضافات المتكررة
const INC_MEAT    = ["أرز", "سلطة", "طحينة", "خضار", "خبز"];
const INC_CHICKEN = [...INC_MEAT, "بطاطس", "كاتشب"];
const INC_BROAST  = ["أرز", "سلطة", "بطاطس", "كاتشب", "خبز"];

// مساعدات لكتابة الأحجام بسرعة
const kd = (k, d) => [{ label: "كندوز", price: k }, { label: "ضاني", price: d }];
const hs = (h, s) => [{ label: "ورك", price: h }, { label: "صدر", price: s }];
const sml = (s, m, l) => [{ label: "صغير", price: s }, { label: "وسط", price: m }, { label: "كبير", price: l }];

const MENU_DATA = {
  restaurant: { name: "مطعم أم هاشم", phone: "201060808085", currency: "ج.م" },

  categories: [
    { id: "all", name: "الكل" }, { id: "mahshi", name: "المحاشي" }, { id: "hawawshi", name: "الحواوشي" },
    { id: "sandwiches", name: "الساندوتشات" }, { id: "tagine", name: "طواجن اللحوم" }, { id: "tarb", name: "الطرب" },
    { id: "grills", name: "مشاوي اللحوم البلدي" }, { id: "kofta", name: "الكفتة" }, { id: "mixed", name: "المشكلات" },
    { id: "friends", name: "صينية الأصدقاء" }, { id: "mexat", name: "المكسات" }, { id: "offers", name: "عروض صواني أم هاشم" },
    { id: "chicken", name: "الفراخ" }, { id: "broast", name: "وجبات البروست" }, { id: "sides", name: "السلطات والإضافات" }
  ],

  dishes: [
    // المحاشي
    { id:1, category:"mahshi", name:"محاشي مشكل / ورق عنب", desc:"محاشي بيتي مشكلة مع ورق عنب", image:IMG.mahshi,
      variants:[{label:"ربع كيلو",price:40},{label:"نصف كيلو",price:80},{label:"كيلو",price:160}] },

    // الحواوشي
    { id:2, category:"hawawshi", name:"رغيف حواوشي عادي", desc:"حواوشي لحمة بلدي", image:IMG.hawawshi, price:25 },
    { id:3, category:"hawawshi", name:"رغيف حواوشي وسط", desc:"حواوشي وسط بحجم أكبر", image:IMG.hawawshi, price:30 },
    { id:4, category:"hawawshi", name:"حواوشي خصوصي كندوز", desc:"حواوشي لحمة كندوز خصوصي", image:IMG.hawawshi, price:50 },
    { id:5, category:"hawawshi", name:"حواوشي ضاني", desc:"حواوشي لحمة ضاني فاخرة", image:IMG.hawawshi, price:60 },

    // الساندوتشات
    { id:6, category:"sandwiches", name:"ساندوتش لحمة", desc:"ساندوتش لحمة بلدي", image:IMG.sandwich, price:75 },
    { id:7, category:"sandwiches", name:"ساندوتش طرب", desc:"ساندوتش طرب مميز", image:IMG.sandwich, price:65 },
    { id:8, category:"sandwiches", name:"ساندوتش كفتة كندوز", desc:"ساندوتش كفتة كندوز", image:IMG.sandwich, price:35 },
    { id:9, category:"sandwiches", name:"ساندوتش كفتة ضاني", desc:"ساندوتش كفتة ضاني", image:IMG.sandwich, price:40 },

    // الطواجن
    { id:10, category:"tagine", name:"طاجن صغير", desc:"طاجن لحمة صغير", image:IMG.tagine, includes:INC_MEAT, variants:kd(60,70) },
    { id:11, category:"tagine", name:"طاجن وسط", desc:"طاجن لحمة وسط", image:IMG.tagine, includes:INC_MEAT, variants:kd(110,125) },
    { id:12, category:"tagine", name:"طاجن كبير", desc:"طاجن لحمة كبير", image:IMG.tagine, includes:INC_MEAT, variants:kd(165,175) },
    { id:13, category:"tagine", name:"طاجن عكاوى / فواكه السعادة", desc:"طاجن عكاوى فاخر", image:IMG.tagine, includes:INC_MEAT, variants:kd(200,225) },
    { id:14, category:"tagine", name:"طاجن لحمة برأس والقلب السمين", desc:"طاجن لحمة برأس والقلب السمين", image:IMG.tagine, includes:INC_MEAT, variants:kd(400,450) },

    // الطرب
    { id:15, category:"tarb", name:"ربع كيلو طرب", desc:"طرب كندوز", image:IMG.tarb, includes:INC_MEAT, price:110 },
    { id:16, category:"tarb", name:"نصف كيلو طرب", desc:"طرب نصف كيلو", image:IMG.tarb, includes:INC_MEAT, variants:kd(200,400) },
    { id:17, category:"tarb", name:"كيلو طرب", desc:"طرب كيلو كامل", image:IMG.tarb, includes:INC_MEAT, variants:kd(300,800) },
    { id:18, category:"tarb", name:"طاجن طرب", desc:"طاجن طرب فاخر", image:IMG.tarb, price:600 },

    // المشاوي
    { id:19, category:"grills", name:"ثمن كيلو لحمة أو كباب", desc:"لحمة بلدي أو كباب كندوز", image:IMG.grill, includes:INC_MEAT, price:110 },
    { id:20, category:"grills", name:"ربع كيلو ريش أو كباب", desc:"ريش أو كباب - ربع كيلو", image:IMG.grill, includes:INC_MEAT, variants:kd(200,400) },
    { id:21, category:"grills", name:"نصف كيلو ريش أو كباب", desc:"ريش أو كباب - نصف كيلو", image:IMG.grill, includes:INC_MEAT, variants:kd(400,800) },

    // الكفتة
    { id:22, category:"kofta", name:"ثمن كيلو كفتة + سلطات", desc:"كفتة بلدي كندوز + سلطات", image:IMG.kofta, includes:INC_MEAT, price:60 },
    { id:23, category:"kofta", name:"ربع كيلو كفتة بلدي", desc:"كفتة بلدي - ربع كيلو", image:IMG.kofta, includes:INC_MEAT, variants:kd(110,125) },
    { id:24, category:"kofta", name:"ثلث كيلو كفتة بلدي", desc:"كفتة بلدي - ثلث كيلو", image:IMG.kofta, includes:INC_MEAT, variants:kd(165,175) },
    { id:25, category:"kofta", name:"نصف كيلو كفتة بلدي", desc:"كفتة بلدي - نصف كيلو", image:IMG.kofta, includes:INC_MEAT, variants:kd(200,225) },
    { id:26, category:"kofta", name:"كيلو كفتة بلدي", desc:"كفتة بلدي - كيلو كامل", image:IMG.kofta, includes:INC_MEAT, variants:kd(400,450) },

    // المشكلات
    { id:27, category:"mixed", name:"ربع لحمة + ثمن كفتة", desc:"مشكل لحمة وكفتة كندوز", image:IMG.tagine, includes:INC_MEAT, price:250 },
    { id:28, category:"mixed", name:"نصف لحمة + ربع كفتة", desc:"مشكل لحمة وكفتة كندوز", image:IMG.tagine, includes:INC_MEAT, price:330 },
    { id:29, category:"mixed", name:"كيلو مشكل", desc:"كيلو مشكل لحمة وكفتة كندوز", image:IMG.tagine, includes:INC_MEAT, price:660 },

    // صينية الأصدقاء
    { id:30, category:"friends", name:"صينية الأصدقاء", desc:"ربع لحمة + ربع كفتة + نصف فرخة", image:IMG.grill, price:500 },

    // المكسات
    { id:31, category:"mexat", name:"ربع مشوي + ثمن كفتة كندوز", desc:"اختر ورك أو صدر", image:IMG.grill, includes:INC_MEAT, variants:hs(140,150) },
    { id:32, category:"mexat", name:"ربع مشوي + نصف كفتة ضاني", desc:"اختر ورك أو صدر", image:IMG.grill, includes:INC_MEAT, variants:hs(150,160) },
    { id:33, category:"mexat", name:"ربع مشوي + ثمن كفتة ضاني", desc:"اختر ورك أو صدر", image:IMG.grill, includes:INC_MEAT, variants:hs(150,160) },
    { id:34, category:"mexat", name:"ربع مشوي + ربع كفتة كندوز", desc:"اختر ورك أو صدر", image:IMG.grill, includes:INC_MEAT, variants:hs(160,170) },
    { id:35, category:"mexat", name:"ربع مشوي + ربع كفتة ضاني", desc:"اختر ورك أو صدر", image:IMG.grill, includes:INC_MEAT, variants:hs(190,200) },
    { id:36, category:"mexat", name:"ربع مشوي + ربع كفتة طرب", desc:"اختر ورك أو صدر", image:IMG.grill, includes:INC_MEAT, variants:hs(200,210) },
    { id:37, category:"mexat", name:"نصف مشوي + ربع كفتة كندوز", desc:"نصف مشوي ورك", image:IMG.grill, includes:INC_MEAT, price:225 },
    { id:38, category:"mexat", name:"نصف مشوي + ربع كفتة ضاني", desc:"نصف مشوي ورك", image:IMG.grill, includes:INC_MEAT, price:235 },
    { id:39, category:"mexat", name:"نصف مشوي + ثمن كفتة ضاني", desc:"نصف مشوي ورك", image:IMG.grill, includes:INC_MEAT, price:135 },
    { id:40, category:"mexat", name:"نصف فرخة + ثمن كفتة ضاني", desc:"نصف فرخة مع ثمن كفتة ضاني", image:IMG.grill, includes:INC_MEAT, price:150 },
    { id:41, category:"mexat", name:"1 قطعة بروست + ثمن كفتة", desc:"قطعة بروست + ثمن كفتة كندوز", image:IMG.grill, includes:INC_MEAT, price:180 },

    // العروض
    { id:42, category:"offers", name:"عرض 1", desc:"رغيف لحمة + ربع طرب + نصف فرخة", image:IMG.grill, price:850 },
    { id:43, category:"offers", name:"عرض 2", desc:"نصف كيلو لحمة + نصف كيلو طرب + نصف فرخة", image:IMG.grill, price:1650 },
    { id:44, category:"offers", name:"عرض 3", desc:"كيلو لحمة + كيلو كفتة + فرخة + كيلو وربع محشي", image:IMG.grill, price:2450 },
    { id:45, category:"offers", name:"عرض 4", desc:"كيلو وربع لحمة + فرخة + ورقة لحم + كيلو محشي", image:IMG.grill, price:3250 },

    // الفراخ
    { id:46, category:"chicken", name:"ربع صدر (إن وجد)", desc:"ربع صدر فرخة مشوية", image:IMG.chicken, includes:INC_CHICKEN, price:90 },
    { id:47, category:"chicken", name:"ربع ورك", desc:"ربع ورك فرخة مشوية", image:IMG.chicken, includes:INC_CHICKEN, price:100 },
    { id:48, category:"chicken", name:"نصف فرخة", desc:"نصف فرخة مشوية", image:IMG.chicken, includes:INC_CHICKEN, price:175 },
    { id:49, category:"chicken", name:"فرخة مشوية كاملة", desc:"فرخة كاملة مشوية مع الإضافات", image:IMG.chicken, includes:INC_CHICKEN, price:350 },
    { id:50, category:"chicken", name:"فرخة كاملة (بدون إضافات)", desc:"فرخة كاملة مشوية فقط", image:IMG.chicken, price:300 },
    { id:51, category:"chicken", name:"فرخة كاملة + ربع كيلو كفتة", desc:"فرخة كاملة مع ربع كيلو كفتة", image:IMG.chicken, price:280 },

    // البروست
    { id:52, category:"broast", name:"وجبة 1 قطعة بروست", desc:"وجبة بروست قطعة واحدة", image:IMG.broast, includes:INC_BROAST, price:100 },
    { id:53, category:"broast", name:"وجبة 2 قطعة بروست", desc:"وجبة بروست قطعتين", image:IMG.broast, includes:INC_BROAST, price:130 },
    { id:54, category:"broast", name:"وجبة 3 قطع بروست", desc:"وجبة بروست 3 قطع", image:IMG.broast, includes:INC_BROAST, price:190 },
    { id:55, category:"broast", name:"وجبة 4 قطع بروست", desc:"وجبة بروست 4 قطع", image:IMG.broast, includes:INC_BROAST, price:255 },
    { id:56, category:"broast", name:"وجبة 6 قطع بروست", desc:"وجبة بروست 6 قطع", image:IMG.broast, includes:INC_BROAST, price:390 },
    { id:57, category:"broast", name:"وجبة عائلي 8 قطع", desc:"وجبة بروست عائلي 8 قطع", image:IMG.broast, includes:INC_BROAST, price:500 },
    { id:58, category:"broast", name:"وجبة عائلي 12 قطعة", desc:"وجبة بروست عائلي 12 قطعة", image:IMG.broast, includes:INC_BROAST, price:750 },
    { id:59, category:"broast", name:"وجبة عائلي 16 قطعة", desc:"وجبة بروست عائلي 16 قطعة", image:IMG.broast, includes:INC_BROAST, price:1000 },

    // السلطات والإضافات
    { id:60, category:"sides", name:"كول سلو", desc:"كول سلو طازج", image:IMG.coleslaw, variants:sml(10,15,20) },
    { id:61, category:"sides", name:"سلطة تركي", desc:"سلطة تركي", image:IMG.salad, variants:sml(10,15,20) },
    { id:62, category:"sides", name:"ثومية", desc:"ثومية بيتي", image:IMG.garlic, variants:sml(10,15,20) },
    { id:63, category:"sides", name:"بطاطس", desc:"بطاطس محمرة", image:IMG.fries, variants:sml(20,40,60) }
  ]
};
