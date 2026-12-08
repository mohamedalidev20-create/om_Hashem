// إعدادات المطعم: أضف رقم واتساب بصيغة دولية بدون + أو مسافات، مثال 2010xxxxxxxx
const RESTAURANT_WHATSAPP = ""; // ضع رقم واتساب أم هاشم هنا قبل النشر
const DEFAULT_MENU = window.OM_HASHEM_DEFAULT_MENU || [];
let MENU = loadMenu();

function loadMenu(){ try { const saved = JSON.parse(localStorage.getItem("omHashemMenu") || "null"); return Array.isArray(saved) && saved.length ? saved : DEFAULT_MENU; } catch(e){ return DEFAULT_MENU; } }

const photoByType = {
  food:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  sandwich:"https://images.unsplash.com/photo-1553909489-cd47e0ef937f?auto=format&fit=crop&w=800&q=80",
  tagine:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80",
  grill:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  kofta:"https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=800&q=80",
  mix:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  tray:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80",
  offer:"https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  chicken:"https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=800&q=80",
  broast:"https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80",
  side:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80"
};
const $ = s => document.querySelector(s);
let activeCategory = "الكل";
let cart = JSON.parse(localStorage.getItem("omHashemCart") || "[]");
let deferredPrompt = null;

function money(n){return `${Number(n).toLocaleString("en-US")} جنيه`;}
function allItems(){return MENU.flatMap(c=>c.items.map((p,i)=>({...p,category:c.name,catIndex:MENU.indexOf(c),index:i,meta:c.meta||""})));}
function renderCategories(){
  const list=$("#categoryList");
  const cats=["الكل",...MENU.map(c=>c.name)];
  list.innerHTML=cats.map((name,i)=>`<button class="category-btn ${activeCategory===name?"active":""}" data-category="${escapeHTML(name)}"><span>${name}</span><small>${i===0?allItems().length:MENU[i-1].items.length}</small></button>`).join("");
  list.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{activeCategory=btn.dataset.category;renderCategories();renderProducts();}));
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderProducts(){
  const q=$("#searchInput").value.trim().toLowerCase();
  const items=allItems().filter(p=>(activeCategory==="الكل"||p.category===activeCategory)&&(`${p.name} ${p.desc} ${p.category} ${p.variants.map(v=>v.label).join(" ")}`).toLowerCase().includes(q));
  $("#activeCategoryTitle").textContent=activeCategory==="الكل"?"كل الأصناف":activeCategory;
  $("#itemCount").textContent=`${items.length} صنف`;
  $("#emptyState").hidden=items.length!==0;
  $("#productGrid").innerHTML=items.map((p,i)=>{
    const hasVariants=p.variants.length>1;
    const price=p.variants.length===1?p.variants[0].price:Math.min(...p.variants.map(v=>v.price));
    const addon=p.meta.startsWith("ADDON|")?`<p class="product-desc">${escapeHTML(p.meta.split("|")[1])}</p>`:"";
    const desc=p.desc?`<p class="product-desc">${escapeHTML(p.desc)}</p>`:addon;
    const options=hasVariants?`<select class="variant-select" aria-label="اختيار الحجم أو النوع" id="variant-${p.catIndex}-${p.index}">${p.variants.map((v,j)=>`<option value="${j}">${escapeHTML(v.label)} — ${money(v.price)}</option>`).join("")}</select>`:"";
    const row=hasVariants?"":`<div class="product-bottom"><span class="price">${money(price)}</span><button class="add-btn" ${p.available===false?"disabled":""} data-add="${p.catIndex}-${p.index}-0" aria-label="إضافة للسلة">+</button></div>`;
    return `<article class="product-card ${p.available===false?"unavailable":""}" style="animation-delay:${Math.min(i*25,250)}ms"><div class="product-photo"><img loading="lazy" src="${photoByType[p.type]||photoByType.food}" alt="${escapeHTML(p.name)}" onerror="this.style.display='none'"><div class="photo-shade"></div><span class="product-number">${p.available===false?"غير متاح":String(i+1).padStart(2,"0")}</span></div><div class="product-body"><h4>${escapeHTML(p.name)}</h4>${desc}${options}${hasVariants?`<div class="product-bottom"><span class="price" id="price-${p.catIndex}-${p.index}">${money(price)}</span><button class="add-btn" ${p.available===false?"disabled":""} data-add="${p.catIndex}-${p.index}-select" aria-label="إضافة للسلة">+</button></div>`:row}</div></article>`;
  }).join("");
  $("#productGrid").querySelectorAll("[data-add]").forEach(btn=>btn.addEventListener("click",()=>addProduct(btn.dataset.add)));
  $("#productGrid").querySelectorAll("select").forEach(sel=>sel.addEventListener("change",()=>{const [ci,pi]=sel.id.replace("variant-","").split("-").map(Number);$("#price-"+ci+"-"+pi).textContent=money(MENU[ci].items[pi].variants[Number(sel.value)].price);}));
}
function addProduct(key){
  const [ci,pi,vi]=key.split("-").map(x=>x==="select"?x:Number(x));
  const p=MENU[ci].items[pi];
  if(p.available===false){toast("الصنف غير متاح حاليًا");return;}
  const select=$("#variant-"+ci+"-"+pi);
  const vIndex=vi==="select"?Number(select.value):vi;
  const v=p.variants[vIndex];
  const id=`${ci}-${pi}-${vIndex}`;
  const found=cart.find(x=>x.id===id);
  if(found)found.qty++;else cart.push({id,name:p.name,variant:v.label,price:v.price,qty:1});
  saveCart();renderCart();toast("اتضاف للسلة بنجاح");
}
function saveCart(){localStorage.setItem("omHashemCart",JSON.stringify(cart));}
function renderCart(){
  const count=cart.reduce((s,x)=>s+x.qty,0),total=cart.reduce((s,x)=>s+x.qty*x.price,0);
  $("#cartCount").textContent=count;$("#cartTotal").textContent=money(total);
  $("#cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-row"><div><b>${escapeHTML(x.name)}</b><small>${escapeHTML(x.variant)} · ${money(x.price)}</small><div class="qty-controls"><button data-qty="${x.id}" data-delta="-1">−</button><span>${x.qty}</span><button data-qty="${x.id}" data-delta="1">+</button></div></div><strong>${money(x.price*x.qty)}</strong></div>`).join(""):`<div class="cart-empty"><span>✦</span><b>السلة لسه فاضية</b><small>اختار أصنافك المفضلة من المنيو.</small></div>`;
  $("#cartItems").querySelectorAll("[data-qty]").forEach(b=>b.addEventListener("click",()=>{const item=cart.find(x=>x.id===b.dataset.qty);item.qty+=Number(b.dataset.delta);if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id);saveCart();renderCart();}));
}
function openCart(){ $("#cartDrawer").classList.add("open");$("#cartBackdrop").classList.add("show");$("#cartDrawer").setAttribute("aria-hidden","false");}
function closeCart(){ $("#cartDrawer").classList.remove("open");$("#cartBackdrop").classList.remove("show");$("#cartDrawer").setAttribute("aria-hidden","true");}
let toastTimer;function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200);}
$("#searchInput").addEventListener("input",renderProducts);
$("#openCart").addEventListener("click",openCart);$("#closeCart").addEventListener("click",closeCart);$("#cartBackdrop").addEventListener("click",closeCart);
$("#checkoutBtn").addEventListener("click",()=>{if(!cart.length){toast("السلة فاضية، اختار أصناف الأول");return;}closeCart();$("#checkoutTotal").textContent=money(cart.reduce((s,x)=>s+x.price*x.qty,0));$("#checkoutModal").classList.add("show");});
$("#closeCheckout").addEventListener("click",()=>$("#checkoutModal").classList.remove("show"));
$("#checkoutModal").addEventListener("click",e=>{if(e.target.id==="checkoutModal")$("#checkoutModal").classList.remove("show");});
function syncFulfillment(){
  const method=document.querySelector('input[name="fulfillment"]:checked')?.value || "delivery";
  $("#addressField").hidden=method!=="delivery";
  $("#pickupTimeField").hidden=method!=="pickup";
  $("#addressField").querySelector("textarea").required=method==="delivery";
  $("#deliveryCard").classList.toggle("selected",method==="delivery");
  $("#pickupCard").classList.toggle("selected",method==="pickup");
}
document.querySelectorAll('input[name="fulfillment"]').forEach(r=>r.addEventListener("change",syncFulfillment));
syncFulfillment();

$("#checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  const data=new FormData(e.currentTarget);
  const method=data.get("fulfillment");
  const lines=cart.map(x=>`• ${x.name} (${x.variant}) × ${x.qty} = ${x.price*x.qty} جنيه`).join("\n");
  const total=cart.reduce((s,x)=>s+x.price*x.qty,0);
  const order={
    id:"OH-"+Date.now(), date:new Date().toLocaleString("ar-EG"),
    name:data.get("name"), phone:data.get("phone"), method,
    address:method==="delivery"?(data.get("address")||""):"",
    pickupTime:method==="pickup"?(data.get("pickupTime")||"في أقرب وقت"):"",
    notes:data.get("notes")||"", lines, total, status:"تم التجهيز للإرسال"
  };
  const orders=JSON.parse(localStorage.getItem("omHashemOrders")||"[]");
  orders.unshift(order);
  localStorage.setItem("omHashemOrders",JSON.stringify(orders.slice(0,100)));
  const message=`طلب جديد من منيو أم هاشم\nرقم الطلب: ${order.id}\nالاسم: ${order.name}\nالموبايل: ${order.phone}\nطريقة الاستلام: ${method==="delivery"?"دليفري":"استلام من المطعم"}\n${method==="delivery"?"العنوان: "+order.address:"ميعاد الاستلام: "+order.pickupTime}\n\n${lines}\n\nالإجمالي: ${total} جنيه\nملاحظات: ${order.notes||"لا يوجد"}`;
  if(!RESTAURANT_WHATSAPP){toast("أضف رقم واتساب المطعم في app.js أولاً");return;}
  window.open(`https://wa.me/${RESTAURANT_WHATSAPP}?text=${encodeURIComponent(message)}`,"_blank");
  cart=[];saveCart();renderCart();$("#checkoutModal").classList.remove("show");e.currentTarget.reset();syncFulfillment();
});

$("#year").textContent=new Date().getFullYear();
$("#mobileMenu").addEventListener("click",()=>{const target=$("#menu");target.scrollIntoView({behavior:"smooth"});});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false;$("#installMenuBtn").hidden=false;});
async function installApp(){if(!deferredPrompt){toast("من قائمة المتصفح اختار إضافة إلى الشاشة الرئيسية");return;}deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("#installBtn").hidden=true;$("#installMenuBtn").hidden=true;}
$("#installBtn").addEventListener("click",installApp);$("#installMenuBtn").addEventListener("click",installApp);

const translations={
 ar:{home:"الرئيسية",menu:"المنيو",story:"حكايتنا",contact:"تواصل معنا",heroEyebrow:"أصالة المذاق المصري",heroTitle:"الطعم الأصيل",heroTitle2:"له عنوان.",heroText1:"من أول لقمة هتعرف إن التفاصيل بتفرق.",heroText2:"اختار أكلك من منيو أم هاشم.",exploreMenu:"استكشف المنيو",discoverStory:"اكتشف حكايتنا",tasteStory:"حكاية مذاق",madeWithCare:"أكل معمول",theRightWay:"على",theRightWay2:"الأصول.",fromKitchen:"اختيارات من مطبخنا",menuOf:"منيو",menuHint:"اختار اللي نفسك فيه… وسيب الباقي علينا.",categories:"الأقسام",foodList:"قائمة الطعام",waiting:"إحنا في انتظارك",stayClose:"خليك قريب",from:"من",settings:"الإعدادات",cart:"السلة",lastStep:"خطوة أخيرة",confirmOrder:"تأكيد الطلب",confirmHint:"اختار طريقة الاستلام وسجّل بياناتك لتجهيز الطلب.",delivery:"دليفري",deliveryHint:"يوصلك لحد عندك",pickup:"استلام من المطعم",pickupHint:"تعالى استلم طلبك بنفسك",customerName:"الاسم",phone:"رقم الموبايل",address:"عنوان التوصيل بالتفصيل",pickupTime:"ميعاد الاستلام من المطعم",notes:"ملاحظات (اختياري)",orderTotal:"إجمالي الطلب",sendWhatsApp:"تأكيد وتجهيز الطلب على واتساب",whatsappSetup:"لازم تضيف رقم واتساب المطعم داخل app.js قبل استقبال الطلبات.",personalize:"خصص تجربتك",language:"اللغة",languageHint:"اختار لغة واجهة الموقع",appearance:"المظهر",appearanceHint:"اختار الوضع اللي يريح عينك",appInstall:"تثبيت التطبيق",appInstallHint:"ضيف أم هاشم للشاشة الرئيسية",install:"تثبيت",offline:"العمل بدون إنترنت",offlineHint:"المنيو والسلة يشتغلوا أوفلاين بعد أول زيارة.",adminPanel:"لوحة إدارة المطعم",clearCart:"تفريغ السلة",offlineNote:"إرسال الطلب لواتساب يحتاج إنترنت. تثبيت التطبيق يحتاج فتح الموقع من رابط HTTPS."},
 en:{home:"Home",menu:"Menu",story:"Our story",contact:"Contact",heroEyebrow:"Authentic Egyptian taste",heroTitle:"Authentic taste",heroTitle2:"Has an address.",heroText1:"From the first bite, details make the difference.",heroText2:"Choose your meal from Om Hashem menu.",exploreMenu:"Explore menu",discoverStory:"Discover our story",tasteStory:"A story of taste",madeWithCare:"Food made",theRightWay:"the",theRightWay2:"right way.",fromKitchen:"Selections from our kitchen",menuOf:"Menu",menuHint:"Choose what you love… leave the rest to us.",categories:"Categories",foodList:"Food menu",waiting:"We are waiting for you",stayClose:"Stay close",from:"to",settings:"Settings",cart:"Cart",lastStep:"One last step",confirmOrder:"Confirm your order",confirmHint:"Choose how to receive your order and enter your details.",delivery:"Delivery",deliveryHint:"Delivered to your address",pickup:"Pickup at restaurant",pickupHint:"Collect your order yourself",customerName:"Your name",phone:"Phone number",address:"Full delivery address",pickupTime:"Pickup time",notes:"Notes (optional)",orderTotal:"Order total",sendWhatsApp:"Confirm & continue on WhatsApp",whatsappSetup:"Add the restaurant WhatsApp number in app.js before accepting orders.",personalize:"Make it yours",language:"Language",languageHint:"Choose the interface language",appearance:"Appearance",appearanceHint:"Choose your preferred display mode",appInstall:"Install app",appInstallHint:"Add Om Hashem to your home screen",install:"Install",offline:"Offline mode",offlineHint:"Menu and cart work offline after your first visit.",adminPanel:"Restaurant dashboard",clearCart:"Clear cart",offlineNote:"Sending orders to WhatsApp requires internet. App installation requires an HTTPS website."}
};
function applyLanguage(lang){
 const dict=translations[lang]||translations.ar;
 document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(dict[k])el.textContent=dict[k];});
 localStorage.setItem("omHashemLanguage",lang);
}
function applyTheme(theme){
 let actual=theme;
 if(theme==="system")actual=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";
 document.documentElement.dataset.theme=actual;
 localStorage.setItem("omHashemTheme",theme);
}
$("#openSettings").addEventListener("click",()=>$("#settingsModal").classList.add("show"));
$("#closeSettings").addEventListener("click",()=>$("#settingsModal").classList.remove("show"));
$("#settingsModal").addEventListener("click",e=>{if(e.target.id==="settingsModal")$("#settingsModal").classList.remove("show");});
$("#languageSelect").value=localStorage.getItem("omHashemLanguage")||"ar";
$("#themeSelect").value=localStorage.getItem("omHashemTheme")||"dark";
applyLanguage($("#languageSelect").value);applyTheme($("#themeSelect").value);
$("#languageSelect").addEventListener("change",e=>applyLanguage(e.target.value));
$("#themeSelect").addEventListener("change",e=>applyTheme(e.target.value));
$("#clearCartBtn").addEventListener("click",()=>{cart=[];saveCart();renderCart();toast("تم تفريغ السلة");});
$("#settingsInstallBtn").addEventListener("click",installApp);
function updateNetworkStatus(){
 const online=navigator.onLine;
 $("#networkStatus").textContent=online?"●":"●";
 $("#networkStatus").classList.toggle("offline",!online);
 $("#offlineStatus").textContent=online?(document.documentElement.lang==="en"?"Online now — offline cache is available after visiting.":"متصل الآن — التخزين للأوفلاين بيتجهز بعد الزيارة."):(document.documentElement.lang==="en"?"You are offline. Cached pages remain available.":"أنت غير متصل. الصفحات المحفوظة تظل متاحة.");
}
window.addEventListener("online",updateNetworkStatus);window.addEventListener("offline",updateNetworkStatus);updateNetworkStatus();
window.addEventListener("storage",e=>{if(e.key==="omHashemMenu"){MENU=loadMenu();renderCategories();renderProducts();}});
document.querySelectorAll(".product-card").forEach(el=>el.classList.add("reveal"));

if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.warn));
renderCategories();renderProducts();renderCart();
