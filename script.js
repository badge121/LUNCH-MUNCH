const products = [
  {id:1,name:"Samosa",category:"Snacks",price:15,emoji:"🥟",desc:"Crispy potato-filled classic",tag:"Bestseller"},
  {id:2,name:"Veg Puff",category:"Bakery",price:20,emoji:"🥐",desc:"Flaky pastry with veggie filling",tag:"Fresh"},
  {id:3,name:"Masala Maggi",category:"Meals",price:35,emoji:"🍜",desc:"Hot, spicy and comforting",tag:"Popular"},
  {id:4,name:"Veg Sandwich",category:"Meals",price:30,emoji:"🥪",desc:"Toasted with fresh vegetables",tag:"Quick bite"},
  {id:5,name:"French Fries",category:"Snacks",price:40,emoji:"🍟",desc:"Crispy salted potato fries",tag:"Popular"},
  {id:6,name:"Cold Coffee",category:"Beverages",price:45,emoji:"🥤",desc:"Chilled coffee, served cold",tag:"Chilled"},
  {id:7,name:"Tea",category:"Beverages",price:12,emoji:"☕",desc:"Freshly brewed campus chai",tag:"Everyday"},
  {id:8,name:"Bread Pakora",category:"Snacks",price:20,emoji:"🍞",desc:"Golden, crunchy and filling",tag:"Fresh"},
  {id:9,name:"Veg Momos",category:"Snacks",price:45,emoji:"🥟",desc:"Steamed momos with chutney",tag:"Popular"},
  {id:10,name:"Brownie",category:"Bakery",price:30,emoji:"🍫",desc:"Soft chocolate treat",tag:"Sweet"},
  {id:11,name:"Lemon Soda",category:"Beverages",price:25,emoji:"🍋",desc:"Refreshing fizzy drink",tag:"Cool"},
  {id:12,name:"Idli Sambhar",category:"Meals",price:35,emoji:"🍘",desc:"Soft idlis with sambhar",tag:"Light meal"}
];
let cart = {};
let orders = JSON.parse(localStorage.getItem("quickbite_orders") || "[]");
let profile = JSON.parse(localStorage.getItem("quickbite_profile") || '{"name":"Student User","id":"Student"}');
let activeCategory = "All";
let currentTab = "grouped";
const $ = id => document.getElementById(id);
const money = n => "₹" + n;
function saveOrders(){localStorage.setItem("quickbite_orders",JSON.stringify(orders));}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2300);}
function renderMenu(){
  const list=products.filter(p=>activeCategory==="All"||p.category===activeCategory);
  $("menuGrid").innerHTML=list.map(p=>`<article class="food-card"><div class="food-art"><span class="food-tag">${p.tag}</span>${p.emoji}</div><div class="food-info"><h3>${p.name}</h3><p>${p.desc}</p><div class="food-bottom"><span class="food-price">${money(p.price)}</span><button class="add-btn" onclick="addToCart(${p.id})">+ Add</button></div></div></article>`).join("");
}
function addToCart(id){cart[id]=(cart[id]||0)+1;renderCart();toast("Added to your cart");}
function changeQty(id,delta){cart[id]=(cart[id]||0)+delta;if(cart[id]<=0)delete cart[id];renderCart();}
function renderCart(){
 const entries=Object.entries(cart);let total=0,count=0;
 $("cartItems").innerHTML=entries.length?entries.map(([id,qty])=>{const p=products.find(x=>x.id==id);total+=p.price*qty;count+=qty;return `<div class="cart-line"><div class="cart-line-info"><div class="mini-food">${p.emoji}</div><div><strong>${p.name}</strong><small>${money(p.price)} each</small></div></div><div class="qty-controls"><button onclick="changeQty(${id},-1)">−</button><span>${qty}</span><button onclick="changeQty(${id},1)">+</button></div></div>`}).join(""):'<div class="empty-state">Your cart is empty. Add a snack to get started.</div>';
 $("cartCount").textContent=count;$("cartTotal").textContent=money(total);
}
function nextToken(){let max=orders.reduce((m,o)=>Math.max(m,Number(o.token.replace(/\D/g,""))||0),0);return "QB"+String(max+1).padStart(3,"0");}
function placeOrder(){
 const entries=Object.entries(cart);if(!entries.length){toast("Add at least one item first");return;}
 const items=entries.map(([id,qty])=>{const p=products.find(x=>x.id==id);return {id:p.id,name:p.name,emoji:p.emoji,price:p.price,qty};});
 const total=items.reduce((s,x)=>s+x.price*x.qty,0);
 const order={token:nextToken(),customer:profile.name,studentId:profile.id,items,total,pickup:$("pickupSlot").value,status:"Received",created:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})};
 orders.unshift(order);saveOrders();cart={};renderCart();renderCustomerOrders();renderVendor();showBill(order);toast("Order placed successfully!");
}
function showBill(o){
 $("billToken").textContent="#"+o.token;$("billTotal").textContent=money(o.total);
 $("billDetails").innerHTML=`<div class="bill-row"><span>Customer</span><strong>${escapeHtml(o.customer)}</strong></div><div class="bill-row"><span>Pickup</span><strong>${escapeHtml(o.pickup)}</strong></div>`+o.items.map(i=>`<div class="bill-row"><span>${i.emoji} ${i.name} × ${i.qty}</span><strong>${money(i.price*i.qty)}</strong></div>`).join("");
 $("billModal").classList.remove("hidden");
}
function renderCustomerOrders(){
 $("customerOrders").innerHTML=orders.filter(o=>o.studentId===profile.id||o.customer===profile.name).slice(0,5).map(o=>`<div class="customer-order"><div><strong>#${o.token} · ${o.items.map(i=>i.name).join(", ")}</strong><small>${o.pickup} · ${money(o.total)}</small></div><span class="status ${o.status.toLowerCase()}">${o.status}</span></div>`).join("")||'<div class="empty-state">Your placed orders will show here.</div>';
}
function renderVendor(){
 const active=orders.filter(o=>o.status!=="Collected");
 $("totalOrders").textContent=orders.length;$("totalItems").textContent=active.reduce((s,o)=>s+o.items.reduce((a,i)=>a+i.qty,0),0);
 $("readyOrders").textContent=orders.filter(o=>o.status==="Ready").length;$("salesValue").textContent=money(orders.reduce((s,o)=>s+o.total,0));
 $("ordersBadge").textContent=orders.length;$("groupedBadge").textContent=active.length;
 const grouped={};active.forEach(o=>o.items.forEach(i=>{if(!grouped[i.id])grouped[i.id]={...i,qty:0,tokens:[]};grouped[i.id].qty+=i.qty;grouped[i.id].tokens.push(o.token);}));
 $("groupedOrders").innerHTML=Object.values(grouped).length?Object.values(grouped).map(g=>`<div class="group-card"><div class="group-top"><div class="group-emoji">${g.emoji}</div><div><strong>${g.name}</strong><small>${g.tokens.length} order(s) include this item</small></div></div><div class="group-quantity"><strong>${g.qty} <span>portions</span></strong><span>${[...new Set(g.tokens)].join(", ")}</span></div><button class="batch-btn" onclick="startBatch(${g.id})">Mark batch as preparing</button></div>`).join(""):'<div class="empty-state">No items waiting to be prepared. New orders will appear here.</div>';
 const filter=$("orderFilter").value;
 const visible=orders.filter(o=>filter==="All"||o.status===filter);
 $("individualOrders").innerHTML=visible.length?visible.map(o=>`<div class="order-card"><div class="order-main"><div class="token-chip">#${o.token}</div><div><strong>${escapeHtml(o.customer)} · ${money(o.total)}</strong><small>${o.items.map(i=>`${i.name} × ${i.qty}`).join(" · ")} · ${o.pickup} · ${o.created}</small></div></div><div class="order-actions"><button class="details-btn" onclick="viewOrder('${o.token}')">Bill</button><select class="input" onchange="updateStatus('${o.token}',this.value)">${["Received","Preparing","Ready","Collected"].map(s=>`<option ${o.status===s?"selected":""}>${s}</option>`).join("")}</select></div></div>`).join(""):'<div class="empty-state">No orders in this category.</div>';
}
function startBatch(id){
 let changed=0;orders.forEach(o=>{if(o.status==="Received"&&o.items.some(i=>i.id===id)){o.status="Preparing";changed++;}});
 saveOrders();renderVendor();renderCustomerOrders();toast(changed?`Updated ${changed} order(s) to Preparing`:"No new orders for this item");
}
function updateStatus(token,status){const o=orders.find(x=>x.token===token);if(o){o.status=status;saveOrders();renderVendor();renderCustomerOrders();toast(`${token} marked ${status}`);}}
function viewOrder(token){const o=orders.find(x=>x.token===token);if(o)showBill(o);}
function switchRole(role){
 $("customerView").classList.toggle("hidden",role!=="customer");$("vendorView").classList.toggle("hidden",role!=="vendor");
 document.querySelectorAll(".role-btn").forEach(b=>b.classList.toggle("active",b.dataset.role===role));
 if(role==="vendor")renderVendor();
}
function escapeHtml(str){return String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
document.querySelectorAll(".role-btn").forEach(b=>b.addEventListener("click",()=>switchRole(b.dataset.role)));
document.querySelectorAll(".category-btn").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.category;document.querySelectorAll(".category-btn").forEach(x=>x.classList.toggle("active",x===b));renderMenu();}));
document.querySelectorAll(".vendor-tab").forEach(b=>b.addEventListener("click",()=>{currentTab=b.dataset.tab;document.querySelectorAll(".vendor-tab").forEach(x=>x.classList.toggle("active",x===b));$("groupedTab").classList.toggle("hidden",currentTab!=="grouped");$("ordersTab").classList.toggle("hidden",currentTab!=="orders");}));
$("placeOrderBtn").addEventListener("click",placeOrder);
$("clearCartBtn").addEventListener("click",()=>{cart={};renderCart();});
$("editProfileBtn").addEventListener("click",()=>{$("studentName").value=profile.name;$("studentId").value=profile.id;$("profileModal").classList.remove("hidden");});
$("saveProfileBtn").addEventListener("click",()=>{profile={name:$("studentName").value.trim()||"Student User",id:$("studentId").value.trim()||"Student"};localStorage.setItem("quickbite_profile",JSON.stringify(profile));$("profileName").textContent=profile.name;$("customerGreeting").textContent=profile.name.split(" ")[0];$("profileModal").classList.add("hidden");renderCustomerOrders();toast("Profile updated");});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$(b.dataset.close).classList.add("hidden")));
$("orderFilter").addEventListener("change",renderVendor);
$("demoResetBtn").addEventListener("click",()=>{if(confirm("Clear all demo orders from this browser?")){orders=[];saveOrders();renderVendor();renderCustomerOrders();toast("Demo orders cleared");}});
$("profileName").textContent=profile.name;$("customerGreeting").textContent=profile.name.split(" ")[0];
renderMenu();renderCart();renderCustomerOrders();renderVendor();
