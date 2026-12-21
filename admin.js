(() => {
  "use strict";
  const cfg = window.TECHWISE_CONFIG || {};
  const ready = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !String(cfg.SUPABASE_URL).includes("YOUR-PROJECT") &&
    !String(cfg.SUPABASE_ANON_KEY).includes("YOUR_SUPABASE") &&
    window.supabase?.createClient;
  const $ = (s) => document.querySelector(s);
  const loginScreen = $("#loginScreen"), appShell = $("#appShell");
  let db = null, products = [], editingId = null;

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = n => "LKR " + Number(n || 0).toLocaleString("en-LK", {maximumFractionDigits:2});
  function toast(msg) { const t=$("#toast"); t.textContent=msg; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2600); }
  function message(el, msg) { el.textContent = msg || ""; }

  if (!ready) {
    message($("#loginMessage"), "Supabase configuration is missing. Check config.js and reload this page.");
    $("#loginButton").disabled = true;
    return;
  }
  db = window.supabase.createClient(cfg.SUPABASE_URL.replace(/\/rest\/v1\/?$/, ""), cfg.SUPABASE_ANON_KEY);

  async function showSession(session) {
    if (!session) { appShell.hidden=true; loginScreen.hidden=false; return; }
    const { data, error } = await db.rpc("is_tecwise_admin");
    if (error || data !== true) {
      await db.auth.signOut();
      message($("#loginMessage"), "This account is not authorised as an administrator. Ask the project owner to grant admin access.");
      loginScreen.hidden=false; appShell.hidden=true; return;
    }
    loginScreen.hidden=true; appShell.hidden=false;
    $("#adminEmail").textContent = session.user.email || "Administrator";
    await loadProducts();
  }

  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const btn=$("#loginButton"); btn.disabled=true; message($("#loginMessage"),"Signing in…");
    const fd=new FormData(e.currentTarget);
    const {data,error}=await db.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});
    btn.disabled=false;
    if(error){message($("#loginMessage"),error.message);return;}
    message($("#loginMessage"),"");
    await showSession(data.session);
  });
  db.auth.onAuthStateChange((_event, session) => { if (!session) {appShell.hidden=true;loginScreen.hidden=false;} });
  $("#signOutButton").addEventListener("click", async()=>{await db.auth.signOut();toast("Signed out.");});
  $("#refreshButton").addEventListener("click",loadProducts);
  $("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));

  async function loadProducts() {
    $("#productRows").innerHTML='<tr><td colspan="6" class="empty-cell">Loading catalogue…</td></tr>';
    const {data,error}=await db.from("products").select("*").order("created_at",{ascending:false});
    if(error){$("#productRows").innerHTML=`<tr><td colspan="6" class="empty-cell">${esc(error.message)}</td></tr>`;return;}
    products=data||[]; render();
  }
  function render() {
    const q=$("#searchProducts").value.trim().toLowerCase(), status=$("#statusFilter").value;
    const list=products.filter(p=>{
      const matches=`${p.name||""} ${p.category||""} ${p.description||""}`.toLowerCase().includes(q);
      const statusMatch=status==="all"||(status==="active"&&p.is_active)||(status==="inactive"&&!p.is_active)||(status==="low"&&Number(p.stock)>0&&Number(p.stock)<=5)||(status==="out"&&Number(p.stock)<=0);
      return matches&&statusMatch;
    });
    $("#totalProducts").textContent=products.length;
    $("#activeProducts").textContent=products.filter(p=>p.is_active).length;
    $("#lowStockProducts").textContent=products.filter(p=>Number(p.stock)>0&&Number(p.stock)<=5).length;
    $("#outStockProducts").textContent=products.filter(p=>Number(p.stock)<=0).length;
    $("#navProductCount").textContent=products.length;
    $("#resultCount").textContent=`${list.length} shown`;
    $("#tableSummary").textContent=`Showing ${list.length} of ${products.length} products`;
    if(!list.length){$("#productRows").innerHTML='<tr><td colspan="6" class="empty-cell">No products found. Add your first product.</td></tr>';return;}
    $("#productRows").innerHTML=list.map(p=>{
      const stock=Number(p.stock??0), stockClass=stock<=0?"stock-out":stock<=5?"stock-low":"";
      const image=p.image_url||"";
      return `<tr>
        <td><div class="product-cell"><img class="product-thumb" src="${esc(image)}" alt="" onerror="this.style.visibility='hidden'"><div><b>${esc(p.name)}</b><small>${esc(String(p.id).slice(0,8))}</small></div></div></td>
        <td>${esc(p.category||"Accessories")}</td><td class="price-cell">${money(p.price)}</td>
        <td class="${stockClass}">${stock}</td><td><span class="status ${p.is_active?"active":"inactive"}">${p.is_active?"Active":"Hidden"}</span></td>
        <td><div class="row-actions"><button class="mini-btn" data-edit="${esc(p.id)}">Edit</button><button class="mini-btn delete" data-delete="${esc(p.id)}">Delete</button></div></td>
      </tr>`;
    }).join("");
  }
  $("#searchProducts").addEventListener("input",render);
  $("#statusFilter").addEventListener("change",render);

  function openForm(product=null) {
    editingId=product?.id||null;
    const form=$("#productForm"); form.reset();
    form.elements.id.value=product?.id||"";
    form.elements.name.value=product?.name||"";
    form.elements.category.value=product?.category||"Earbuds";
    form.elements.price.value=product?.price??"";
    form.elements.old_price.value=product?.old_price??"";
    form.elements.stock.value=product?.stock??1;
    form.elements.image_url.value=product?.image_url||"";
    form.elements.description.value=product?.description||"";
    form.elements.featured.checked=!!product?.featured;
    form.elements.is_active.checked=product?product.is_active!==false:true;
    $("#formTitle").textContent=product?"Edit product":"Add a product";
    $("#saveProductButton").textContent=product?"Save changes ↗":"Save product ↗";
    message($("#formMessage"),"");
    $("#productModal").classList.add("visible");
    $("#productModal").setAttribute("aria-hidden","false");
  }
  function closeForm(){$("#productModal").classList.remove("visible");$("#productModal").setAttribute("aria-hidden","true");}
  $("#newProductButton").addEventListener("click",()=>openForm());
  $("#closeModal").addEventListener("click",closeForm);
  $("#cancelModal").addEventListener("click",closeForm);
  $("#productModal").addEventListener("click",e=>{if(e.target===$("#productModal"))closeForm();});

  $("#productRows").addEventListener("click",async e=>{
    const edit=e.target.closest("[data-edit]"), del=e.target.closest("[data-delete]");
    if(edit){const p=products.find(x=>String(x.id)===edit.dataset.edit);if(p)openForm(p);}
    if(del){
      const p=products.find(x=>String(x.id)===del.dataset.delete);if(!p)return;
      if(!confirm(`Delete "${p.name}"? This cannot be undone.`))return;
      const {error}=await db.from("products").delete().eq("id",p.id);
      if(error){toast("Delete failed: "+error.message);return;}
      toast("Product deleted.");await loadProducts();
    }
  });

  $("#productForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const form=e.currentTarget, fd=new FormData(form), btn=$("#saveProductButton");
    const payload={
      name:String(fd.get("name")||"").trim(),
      category:String(fd.get("category")||"Accessories"),
      price:Number(fd.get("price")),
      old_price:fd.get("old_price")?Number(fd.get("old_price")):0,
      stock:Number(fd.get("stock")),
      image_url:String(fd.get("image_url")||"").trim()||null,
      description:String(fd.get("description")||"").trim(),
      featured:form.elements.featured.checked,
      is_active:form.elements.is_active.checked
    };
    if(!payload.name||!Number.isFinite(payload.price)||payload.price<0||!Number.isInteger(payload.stock)||payload.stock<0){message($("#formMessage"),"Please check the product name, price and stock quantity.");return;}
    btn.disabled=true;message($("#formMessage"),"Saving…");
    let result;
    if(editingId) result=await db.from("products").update(payload).eq("id",editingId);
    else result=await db.from("products").insert(payload);
    btn.disabled=false;
    if(result.error){message($("#formMessage"),result.error.message);return;}
    closeForm();toast(editingId?"Product updated.":"Product added.");await loadProducts();
  });

  db.auth.getSession().then(({data})=>showSession(data.session));
})(); 
