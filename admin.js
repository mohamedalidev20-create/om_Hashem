let menu=loadMenu();
function loadMenu(){try{const m=JSON.parse(localStorage.getItem("omHashemMenu")||"null");return Array.isArray(m)&&m.length?m:window.OM_HASHEM_DEFAULT_MENU;}catch(e){return window.OM_HASHEM_DEFAULT_MENU;}}
function saveMenu(){localStorage.setItem("omHashemMenu",JSON.stringify(menu));render();}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function products(){return menu.flatMap((c,ci)=>c.items.map((p,pi)=>({...p,category:c.name,ci,pi})));}
function render(){
 const all=products(),available=all.filter(p=>p.available!==false);
 document.querySelector("#categoryStat").textContent=menu.length;
 document.querySelector("#productStat").textContent=all.length;
 document.querySelector("#availableStat").textContent=available.length;
 const orders=JSON.parse(localStorage.getItem("omHashemOrders")||"[]");
 document.querySelector("#ordersStat").textContent=orders.length;
 const filter=document.querySelector("#categoryFilter"),prev=filter.value;
 filter.innerHTML='<option value="all">كل الأقسام</option>'+menu.map(c=>`<option>${esc(c.name)}</option>`).join("");
 if([...filter.options].some(o=>o.value===prev))filter.value=prev;
 const q=document.querySelector("#adminSearch").value.trim().toLowerCase();
 const selected=filter.value;
 document.querySelector("#menuTable").innerHTML=all.filter(p=>(selected==="all"||p.category===selected)&&(`${p.name} ${p.category}`).toLowerCase().includes(q)).map(p=>`<tr>
 <td><b>${esc(p.name)}</b>${p.desc?`<small>${esc(p.desc)}</small>`:""}</td><td>${esc(p.category)}</td>
 <td>${p.variants.map(v=>`${esc(v.label)}: ${Number(v.price).toLocaleString("en-US")} ج`).join("<br>")}</td>
 <td><button class="availability ${p.available===false?"off":""}" data-toggle="${p.ci}|${p.pi}">${p.available===false?"غير متاح":"متاح"}</button></td>
 <td><div class="row-actions"><button data-edit="${p.ci}|${p.pi}">تعديل</button><button data-delete="${p.ci}|${p.pi}">حذف</button></div></td></tr>`).join("")||'<tr><td colspan="5">لا توجد أصناف مطابقة.</td></tr>';
 document.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>{const [ci,pi]=b.dataset.toggle.split("|").map(Number);menu[ci].items[pi].available=menu[ci].items[pi].available===false;saveMenu();});
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openForm(...b.dataset.edit.split("|").map(Number)));
 document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{const [ci,pi]=b.dataset.delete.split("|").map(Number);if(confirm("متأكد من حذف الصنف؟")){menu[ci].items.splice(pi,1);saveMenu();}});
 document.querySelector("#ordersList").innerHTML=orders.length?orders.map(o=>`<article class="order-row"><div><b>${esc(o.name)} — ${esc(o.id)}</b><br><small>${esc(o.date)} · ${o.method==="pickup"?"استلام من المطعم":"دليفري"}</small></div><b>${Number(o.total).toLocaleString("en-US")} جنيه</b></article>`).join(""):"<p class='muted'>لا توجد طلبات محفوظة على هذا الجهاز حتى الآن.</p>";
}
const modal=document.querySelector("#productModal"),form=document.querySelector("#productForm");
function fillCategories(){document.querySelector("#formCategory").innerHTML=menu.map(c=>`<option>${esc(c.name)}</option>`).join("");}
function openForm(ci=null,pi=null){
 form.reset();fillCategories();
 if(ci!==null){const p=menu[ci].items[pi];document.querySelector("#formTitle").textContent="تعديل الصنف";form.elements.originalCategory.value=ci;form.elements.originalIndex.value=pi;form.elements.name.value=p.name;form.elements.category.value=menu[ci].name;form.elements.desc.value=p.desc||"";form.elements.type.value=p.type||"food";form.elements.variants.value=p.variants.map(v=>`${v.label} | ${v.price}`).join("\n");}
 else{document.querySelector("#formTitle").textContent="إضافة صنف جديد";form.elements.originalCategory.value="";form.elements.originalIndex.value=""; }
 modal.classList.add("show");
}
function closeForm(){modal.classList.remove("show");}
document.querySelector("#addProductBtn").onclick=()=>openForm();
document.querySelector("#closeProductModal").onclick=closeForm;document.querySelector("#cancelProduct").onclick=closeForm;
modal.addEventListener("click",e=>{if(e.target===modal)closeForm();});
form.addEventListener("submit",e=>{
 e.preventDefault();const d=new FormData(form);
 const variants=String(d.get("variants")).split(/\n/).map(line=>{const parts=line.split("|");return {label:(parts[0]||"").trim(),price:Number((parts[1]||"").trim())};}).filter(v=>v.label&&Number.isFinite(v.price)&&v.price>=0);
 if(!variants.length){alert("اكتب حجمًا وسعرًا صحيحين على الأقل.");return;}
 const item={name:String(d.get("name")).trim(),desc:String(d.get("desc")).trim(),variants,type:d.get("type"),available:true};
 const oldCi=d.get("originalCategory"),oldPi=d.get("originalIndex");
 if(oldCi!==""&&oldPi!==""){const previous=menu[Number(oldCi)].items[Number(oldPi)];item.available=previous.available!==false;menu[Number(oldCi)].items.splice(Number(oldPi),1);}
 const category=menu.find(c=>c.name===d.get("category"));category.items.push(item);
 saveMenu();closeForm();
});
document.querySelector("#adminSearch").addEventListener("input",render);
document.querySelector("#categoryFilter").addEventListener("change",render);
document.querySelector("#restoreBtn").onclick=()=>{if(confirm("استعادة المنيو الأصلية؟ سيتم استبدال التعديلات الحالية.")){localStorage.removeItem("omHashemMenu");menu=window.OM_HASHEM_DEFAULT_MENU;render();}};
document.querySelector("#clearOrdersBtn").onclick=()=>{if(confirm("مسح سجل الطلبات المحلي؟")){localStorage.removeItem("omHashemOrders");render();}};
document.querySelector("#exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify({menu,orders:JSON.parse(localStorage.getItem("omHashemOrders")||"[]")},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="om-hashem-backup.json";a.click();URL.revokeObjectURL(a.href);};
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
