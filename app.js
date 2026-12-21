(() => {
  "use strict";
  const cfg = window.TECHWISE_CONFIG || {};
  const hasSupabaseConfig = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes("YOUR-PROJECT") &&
    cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
  const supabase = hasSupabaseConfig && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const money = n => "LKR " + Number(n || 0).toLocaleString("en-LK", { maximumFractionDigits: 2 });
  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  const placeholderImage = "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85";
  let products = [], activeFilter = "All", searchTerm = "", cart = readCart();

  function readCart() { try { return JSON.parse(localStorage.getItem("tw_cart") || "[]"); } catch { return []; } }
  function saveCart() { localStorage.setItem("tw_cart", JSON.stringify(cart)); renderCart(); }
  function notify(message) { const t=$("#toast"); t.textContent=message; t.classList.add("show"); clearTimeout(notify.timer); notify.timer=setTimeout(()=>t.classList.remove("show"),2600); }
  function normalizeProduct(p) {
    return { id:String(p.id), name:p.name || p.name_en || "Untitled product", category:p.category || "Accessories",
      price:Number(p.price || 0), oldPrice:Number(p.old_price || p.oldPrice || 0), image:p.image_url || p.image || placeholderImage,
      description:p.description || "A thoughtfully selected tech essential for everyday use.", stock:Number(p.stock ?? 99), featured:!!p.featured, active:p.is_active !== false };
  }
  const demoProducts = [
    {id:"demo-1",name:"AirBeat Pro Earbuds",category:"Earbuds",price:8990,oldPrice:10990,image:"https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85",description:"Immersive everyday audio in a compact wireless design.",stock:12,featured:true},
    {id:"demo-2",name:"Studio Wireless Headphones",category:"Headphones",price:14990,oldPrice:17990,image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",description:"Comfortable over-ear listening with a clean, modern profile.",stock:8,featured:true},
    {id:"demo-3",name:"PowerCore 20K",category:"Power Banks",price:7990,oldPrice:8990,image:"https://images.unsplash.com/photo-1609592424833-7d3c7b5f5c9d?auto=format&fit=crop&w=900&q=85",description:"Reliable portable power for your everyday devices.",stock:15,featured:true},
    {id:"demo-4",name:"Compact Bluetooth Speaker",category:"Accessories",price:6490,oldPrice:0,image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85",description:"Bring your favourite sound wherever the day takes you.",stock:6,featured:false},
    {id:"demo-5",name:"True Wireless Mini",category:"Earbuds",price:5490,oldPrice:0,image:"https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=85",description:"Lightweight wireless earbuds made for daily listening.",stock:20,featured:false},
    {id:"demo-6",name:"Everyday USB-C Charger",category:"Accessories",price:3290,oldPrice:3990,image:"https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85",description:"A compact charging companion for compatible devices.",stock:25,featured:false},
    {id:"demo-7",name:"Slim 10K Power Bank",category:"Power Banks",price:5990,oldPrice:0,image:"https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=85",description:"Pocket-friendly backup power for busy days.",stock:9,featured:false},
    {id:"demo-8",name:"On-Ear Wireless",category:"Headphones",price:9990,oldPrice:11990,image:"https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=85",description:"A balanced sound experience with all-day comfort.",stock:5,featured:false}
  ].map(normalizeProduct);

  async function loadProducts() {
    if (supabase) {
      try {
        const {data,error}=await supabase.from("products").select("*").eq("is_active",true).order("created_at",{ascending:false});
        if (error) throw error;
        products=(data || []).map(normalizeProduct);
        $("#resultCount").textContent=`${products.length} products`;
        renderProducts(); return;
      } catch(err) { console.error("Supabase products:",err); notify("Could not load database products. Showing preview collection."); }
    } else {
      $("#resultCount").textContent="Preview collection · connect Supabase to go live";
    }
    products=demoProducts; renderProducts();
  }
  function filteredProducts() {
    return products.filter(p => (activeFilter==="All" || p.category.toLowerCase()===activeFilter.toLowerCase()) &&
      (!searchTerm || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(searchTerm)));
  }
  function renderProducts() {
    const list=filteredProducts(); $("#resultCount").textContent=`${list.length} ${list.length===1?"product":"products"}`;
    $("#emptyState").hidden=!!list.length;
    $("#productGrid").innerHTML=list.map((p,i)=>`<article class="product-card" style="--delay:${i*55}ms">
      <button class="product-image" data-view="${escapeHTML(p.id)}" aria-label="View ${escapeHTML(p.name)}">
        <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy" onerror="this.src='${placeholderImage}'">
        ${p.oldPrice>p.price?`<span class="sale-tag">SPECIAL PRICE</span>`:""}<span class="quick-view">Quick view ↗</span>
      </button>
      <div class="product-info"><div><span class="product-category">${escapeHTML(p.category)}</span><h3>${escapeHTML(p.name)}</h3></div><div class="product-price"><b>${money(p.price)}</b>${p.oldPrice>p.price?`<del>${money(p.oldPrice)}</del>`:""}</div></div>
      <button class="add-button" data-add="${escapeHTML(p.id)}" ${p.stock<=0?"disabled":""}>${p.stock<=0?"Out of stock":"Add to bag"} <span>+</span></button>
    </article>`).join("");
  }
  function findProduct(id) { return products.find(p=>p.id===String(id)); }
  function addToCart(id) {
    const p=findProduct(id); if(!p) return;
    const item=cart.find(x=>x.id===p.id);
    if(item) item.qty=Math.min(item.qty+1, Math.max(1,p.stock)); else cart.push({id:p.id,name:p.name,price:p.price,image:p.image,qty:1});
    saveCart(); notify("Added to your bag.");
  }
  function renderCart() {
    const count=cart.reduce((n,x)=>n+x.qty,0), total=cart.reduce((n,x)=>n+x.price*x.qty,0);
    $("#cartCount").textContent=count; $("#drawerCount").textContent=`(${count})`; $("#cartSubtotal").textContent=money(total); $("#checkoutTotal").textContent=money(total);
    $("#cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-item"><img src="${escapeHTML(x.image)}" alt=""><div class="cart-item-info"><b>${escapeHTML(x.name)}</b><span>${money(x.price)}</span><div class="qty-control"><button data-qty="${escapeHTML(x.id)}" data-step="-1" aria-label="Decrease quantity">−</button><span>${x.qty}</span><button data-qty="${escapeHTML(x.id)}" data-step="1" aria-label="Increase quantity">+</button></div></div><button class="remove-item" data-remove="${escapeHTML(x.id)}" aria-label="Remove item">×</button></div>`).join(""):`<div class="cart-empty"><span>✳</span><b>Your bag is waiting.</b><p>Find something useful for your everyday.</p><button class="text-link" id="emptyShop">Explore the collection ↗</button></div>`;
    $("#checkoutOpen").disabled=!cart.length;
  }
  function openCart() { $("#cartDrawer").classList.add("open"); $("#overlay").classList.add("visible"); $("#cartDrawer").setAttribute("aria-hidden","false"); }
  function closeCart() { $("#cartDrawer").classList.remove("open"); $("#overlay").classList.remove("visible"); $("#cartDrawer").setAttribute("aria-hidden","true"); }
  function openModal(id) { $("#"+id).classList.add("visible"); $("#"+id).setAttribute("aria-hidden","false"); document.body.classList.add("modal-open"); }
  function closeModal(id) { $("#"+id).classList.remove("visible"); $("#"+id).setAttribute("aria-hidden","true"); if(!$(".modal-wrap.visible")) document.body.classList.remove("modal-open"); }
  function showProduct(id) {
    const p=findProduct(id); if(!p) return;
    $("#productModalContent").innerHTML=`<div class="product-detail-image"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}"></div><div class="product-detail-copy"><span class="eyebrow dark-eyebrow">${escapeHTML(p.category)}</span><h2>${escapeHTML(p.name)}</h2><div class="detail-price">${money(p.price)} ${p.oldPrice>p.price?`<del>${money(p.oldPrice)}</del>`:""}</div><p>${escapeHTML(p.description)}</p><div class="stock-note">${p.stock>0?`● In stock (${p.stock} available)`:"Currently out of stock"}</div><button class="btn btn-dark detail-add" data-add="${escapeHTML(p.id)}" ${p.stock<=0?"disabled":""}>Add to bag — ${money(p.price)} ↗</button><div class="detail-footnote">Need help choosing? Contact our team for product details.</div></div>`;
    openModal("productModal");
  }
  function openCheckout() { if(!cart.length) return; closeCart(); $("#checkoutMessage").textContent=""; openModal("checkoutModal"); }
  function orderPayload(form) {
    const data=new FormData(form), customer={name:data.get("name").trim(),phone:data.get("phone").trim(),address:data.get("address").trim(),city:data.get("city").trim(),email:data.get("email").trim(),note:data.get("note").trim()};
    const items=cart.map(x=>({product_id:x.id.startsWith("demo-")?null:x.id,name:x.name,price:x.price,quantity:x.qty}));
    const total=cart.reduce((n,x)=>n+x.price*x.qty,0);
    return {customer,items,total};
  }
  function whatsappOrder(payload) {
    const number=String(cfg.WHATSAPP_NUMBER||"").replace(/\D/g,"");
    if(!number || /X/i.test(String(cfg.WHATSAPP_NUMBER||"")) || number.length<10) { $("#checkoutMessage").textContent="Add your full WhatsApp number in config.js before using WhatsApp checkout."; return; }
    const lines=payload.items.map(x=>`• ${x.name} × ${x.quantity} — ${money(x.price*x.quantity)}`).join("\n");
    const message=`Hello TechWise.LK! I'd like to place an order.\n\n${lines}\n\nSubtotal: ${money(payload.total)}\n\nName: ${payload.customer.name}\nPhone: ${payload.customer.phone}\nAddress: ${payload.customer.address}\nNearest city: ${payload.customer.city}\n${payload.customer.note?`Note: ${payload.customer.note}\n`:""}\nPlease confirm my order and delivery details.`;
    const opened=window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`,"_blank","noopener");
    if(!opened) $("#checkoutMessage").textContent="WhatsApp could not open automatically. Allow pop-ups and try again.";
    else $("#checkoutMessage").textContent="Your order is ready in WhatsApp. Press Send there to complete it.";
  }

  document.addEventListener("click",e=>{
    const add=e.target.closest("[data-add]"); if(add){addToCart(add.dataset.add); if(add.closest(".product-modal")) closeModal("productModal");return;}
    const view=e.target.closest("[data-view]"); if(view){showProduct(view.dataset.view);return;}
    const qty=e.target.closest("[data-qty]"); if(qty){const x=cart.find(v=>v.id===qty.dataset.qty);if(x){x.qty+=Number(qty.dataset.step);if(x.qty<1)cart=cart.filter(v=>v!==x);saveCart();}return;}
    const rem=e.target.closest("[data-remove]");if(rem){cart=cart.filter(x=>x.id!==rem.dataset.remove);saveCart();return;}
    const cat=e.target.closest("[data-category]");if(cat){setFilter(cat.dataset.category);document.querySelector("#shop").scrollIntoView({behavior:"smooth"});return;}
    const tab=e.target.closest("[data-filter]");if(tab){setFilter(tab.dataset.filter);return;}
    const close=e.target.closest("[data-close]");if(close){closeModal(close.dataset.close);return;}
  });
  function setFilter(value){activeFilter=value;$$("[data-filter]").forEach(b=>b.classList.toggle("active",b.dataset.filter===value));renderProducts();}
  $("#cartOpen").addEventListener("click",openCart); $("#cartClose").addEventListener("click",closeCart); $("#overlay").addEventListener("click",closeCart);
  $("#continueShopping").addEventListener("click",closeCart); $("#checkoutOpen").addEventListener("click",openCheckout);
  $("#checkoutForm").addEventListener("submit",e=>{e.preventDefault();if(!e.currentTarget.reportValidity())return;whatsappOrder(orderPayload(e.currentTarget));});

  $("#searchToggle").addEventListener("click",()=>{$("#searchPanel").classList.add("visible");$("#searchPanel").setAttribute("aria-hidden","false");$("#searchInput").focus();});
  function closeSearch(){$("#searchPanel").classList.remove("visible");$("#searchPanel").setAttribute("aria-hidden","true");$("#searchInput").value="";searchTerm="";renderProducts();}
  $("#searchClose").addEventListener("click",closeSearch);$("#searchInput").addEventListener("input",e=>{searchTerm=e.target.value.trim().toLowerCase();renderProducts();});
  $$(".modal-wrap").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m.id);}));
  $("#menuToggle").addEventListener("click",()=>document.querySelector(".desktop-nav").classList.toggle("nav-open"));
  $$(".desktop-nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".desktop-nav").classList.remove("nav-open")));
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeCart();closeSearch();$$(".modal-wrap.visible").forEach(m=>closeModal(m.id));}});

  let finderCategory="Earbuds";
  function updateFinder(category){
    finderCategory=category;
    $$("#finderOptions [data-finder]").forEach(b=>b.classList.toggle("active",b.dataset.finder===category));
    const labels={"Earbuds":["Explore wireless earbuds","Compact sound for every day."],"Power Banks":["Find your power bank","Stay charged wherever you go."],"Headphones":["Explore headphones","Settle in and enjoy your sound."],"Accessories":["Browse everyday accessories","Small upgrades for your setup."]};
    const item=labels[category]||labels.Earbuds;
    $("#finderResult").innerHTML=`<span>OUR PICK FOR YOU</span><b>${item[0]}</b><small>${item[1]}</small><button data-finder-go="${category}">Show me ↗</button>`;
  }
  $("#finderOptions").addEventListener("click",e=>{const b=e.target.closest("[data-finder]");if(b)updateFinder(b.dataset.finder);});
  $("#finderResult").addEventListener("click",e=>{const b=e.target.closest("[data-finder-go]");if(b){setFilter(b.dataset.finder);document.querySelector("#shop").scrollIntoView({behavior:"smooth"});}});
  // Keep cart action reachable on small screens while browsing.
  const mobileBar=document.createElement("button");
  mobileBar.className="mobile-cart-bar";mobileBar.id="mobileCartBar";
  mobileBar.innerHTML='<span>View your bag</span><b id="mobileCartTotal">LKR 0</b><i id="mobileCartQty">0</i>';
  mobileBar.addEventListener("click",openCart);document.body.appendChild(mobileBar);
  const originalRenderCart=renderCart;
  renderCart=function(){originalRenderCart();const total=cart.reduce((n,x)=>n+x.price*x.qty,0),count=cart.reduce((n,x)=>n+x.qty,0);$("#mobileCartTotal").textContent=money(total);$("#mobileCartQty").textContent=count;mobileBar.classList.toggle("visible",count>0);};

  $("#year").textContent=new Date().getFullYear(); renderCart(); loadProducts();
})();