/* NOMUD — prototype interactions (persistent cart, FAQ, tabs, gallery, nav, forms) */
(function(){
  "use strict";

  var LANG = document.documentElement.getAttribute("data-lang") || "el";
  var EN = LANG === "en";
  var T = EN ? {
    added:"Added to cart", empty:"Your cart is empty.", remove:"Remove",
    subtotal:"Subtotal", free:"Free", shipping:"Shipping", calc:"calculated at checkout",
    placed:"Thank you! This is a demo order — no payment was taken.",
    sent:"Thanks! Your message has been noted (demo form).", each:"each"
  } : {
    added:"Προστέθηκε στο καλάθι", empty:"Το καλάθι σου είναι άδειο.", remove:"Αφαίρεση",
    subtotal:"Υποσύνολο", free:"Δωρεάν", shipping:"Αποστολή", calc:"υπολογίζεται στο ταμείο",
    placed:"Ευχαριστούμε! Demo παραγγελία — δεν χρεώθηκε πληρωμή.",
    sent:"Ευχαριστούμε! Το μήνυμα καταγράφηκε (demo φόρμα).", each:"/τεμ."
  };

  var KEY = "nomud_cart_v1";
  function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch(e){ return []; } }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch(e){} }
  var cart = load();

  function fmt(n){ return "€" + n.toFixed(2).replace(".", EN ? "." : ","); }
  function subtotal(){ return cart.reduce(function(s,i){ return s + i.price*i.qty; }, 0); }
  function count(){ return cart.reduce(function(s,i){ return s + i.qty; }, 0); }

  function addToCart(item){
    var f = cart.find(function(c){ return c.sku === item.sku; });
    if(f){ f.qty += item.qty; } else { cart.push(Object.assign({}, item)); }
    save(); renderAll(); toast(T.added);
  }
  function setQty(i, d){ cart[i].qty += d; if(cart[i].qty<=0) cart.splice(i,1); save(); renderAll(); }
  function removeAt(i){ cart.splice(i,1); save(); renderAll(); }

  function bump(){
    document.querySelectorAll(".cart-count").forEach(function(c){
      var t = count(); c.textContent = t; c.style.display = t ? "block" : "none";
    });
  }

  function lineHTML(i, idx, removable){
    return '<div class="cart-line">'+
      '<div class="cart-line__img"><img src="'+i.img+'" alt=""></div>'+
      '<div><b>'+i.name+'</b>'+
        '<div class="qty"><button data-act="dec" data-i="'+idx+'">−</button><span>'+i.qty+'</span><button data-act="inc" data-i="'+idx+'">+</button>'+
        (removable?'<button class="cart-line__rm" data-act="rm" data-i="'+idx+'">'+T.remove+'</button>':'')+'</div>'+
      '</div>'+
      '<div class="cart-line__price">'+fmt(i.price*i.qty)+'</div>'+
    '</div>';
  }

  function renderDrawer(){
    var body = document.querySelector(".drawer__body");
    var totalEl = document.querySelector(".drawer__total b");
    if(!body) return;
    body.innerHTML = cart.length ? cart.map(function(i,idx){ return lineHTML(i,idx,false); }).join("")
                                 : '<div class="cart-empty">'+T.empty+'</div>';
    if(totalEl) totalEl.textContent = fmt(subtotal());
  }

  function renderCartPage(){
    var wrap = document.querySelector("#cart-page-body");
    if(!wrap) return;
    var summary = document.querySelector("#cart-summary");
    if(!cart.length){
      wrap.innerHTML = '<div class="cart-empty" style="padding:60px 0">'+T.empty+'</div>';
      if(summary) summary.style.display = "none";
      return;
    }
    if(summary) summary.style.display = "";
    wrap.innerHTML = cart.map(function(i,idx){ return lineHTML(i,idx,true); }).join("");
    var sub = subtotal();
    var s1 = document.querySelector("#sum-sub"), s2 = document.querySelector("#sum-total");
    if(s1) s1.textContent = fmt(sub);
    if(s2) s2.textContent = fmt(sub);
  }

  function renderCheckout(){
    var wrap = document.querySelector("#checkout-items");
    if(!wrap) return;
    wrap.innerHTML = cart.length ? cart.map(function(i){
      return '<div class="co-line"><span><b>'+i.qty+'×</b> '+i.name+'</span><span>'+fmt(i.price*i.qty)+'</span></div>';
    }).join("") : '<div class="cart-empty">'+T.empty+'</div>';
    var sub = subtotal();
    var s1=document.querySelector("#co-sub"), s2=document.querySelector("#co-total");
    if(s1) s1.textContent = fmt(sub);
    if(s2) s2.textContent = fmt(sub);
  }

  function renderAll(){ bump(); renderDrawer(); renderCartPage(); renderCheckout(); }

  // delegated clicks
  document.addEventListener("click", function(e){
    var add = e.target.closest("[data-add]");
    if(add){
      e.preventDefault();
      var qi = document.querySelector("#pdp-qty");
      var qty = add.hasAttribute("data-pdp") && qi ? Math.max(1, parseInt(qi.value,10)||1) : 1;
      addToCart({ sku:add.getAttribute("data-sku"), name:add.getAttribute("data-name"),
        price:parseFloat(add.getAttribute("data-price")), img:add.getAttribute("data-img"), qty:qty });
      if(!document.querySelector("#cart-page-body")) toggle(true);
      return;
    }
    var q = e.target.closest("[data-act]");
    if(q && q.closest(".cart-line")){
      var i = +q.getAttribute("data-i"), a = q.getAttribute("data-act");
      if(a==="inc") setQty(i,1); else if(a==="dec") setQty(i,-1); else if(a==="rm") removeAt(i);
      return;
    }
    if(e.target.closest("[data-cart-open]")){ e.preventDefault(); toggle(true); }
    if(e.target.closest("[data-cart-close]") || e.target.classList.contains("scrim")){ toggle(false); }

    var step = e.target.closest(".qty-stepper button");
    if(step){ var inp = step.parentElement.querySelector("input"); var v=parseInt(inp.value,10)||1;
      v += step.getAttribute("data-step")==="up"?1:-1; inp.value=Math.max(1,v); }

    if(e.target.closest(".menu-toggle")){ document.querySelector(".mobile-nav").classList.add("open"); document.querySelector(".scrim").classList.add("open"); }
    if(e.target.closest("[data-nav-close]")){ document.querySelector(".mobile-nav").classList.remove("open"); document.querySelector(".scrim").classList.remove("open"); }
  });

  function toggle(open){
    var d=document.querySelector(".drawer"); if(!d) return;
    d.classList.toggle("open",open);
    document.querySelector(".scrim").classList.toggle("open",open);
    document.body.style.overflow = open ? "hidden" : "";
  }

  // FAQ
  document.querySelectorAll(".faq-q").forEach(function(btn){
    btn.addEventListener("click", function(){
      var item=btn.closest(".faq-item"); var a=item.querySelector(".faq-a");
      var open=item.classList.toggle("open"); a.style.maxHeight = open ? a.scrollHeight+"px" : 0;
    });
  });

  // tabs
  document.querySelectorAll(".tabbar button").forEach(function(b){
    b.addEventListener("click", function(){
      var id=b.getAttribute("data-tab");
      b.closest(".tabbar").querySelectorAll("button").forEach(function(x){ x.classList.remove("active"); });
      b.classList.add("active");
      document.querySelectorAll(".tabpane").forEach(function(p){ p.classList.toggle("active", p.id===id); });
    });
  });

  // gallery
  document.querySelectorAll(".pdp__thumb").forEach(function(t){
    t.addEventListener("click", function(){
      var src=t.getAttribute("data-img"); var main=document.querySelector(".pdp__main img");
      if(main) main.src=src;
      document.querySelectorAll(".pdp__thumb").forEach(function(x){ x.classList.remove("active"); });
      t.classList.add("active");
    });
  });

  // demo forms
  document.querySelectorAll("form[data-demo]").forEach(function(f){
    f.addEventListener("submit", function(e){
      e.preventDefault();
      toast(f.getAttribute("data-demo")==="checkout" ? T.placed : T.sent);
      if(f.getAttribute("data-demo")==="checkout"){ cart=[]; save(); renderAll(); setTimeout(function(){ f.reset(); },300); }
      else f.reset();
    });
  });

  // toast
  var toastEl;
  function toast(msg){
    if(!toastEl){ toastEl=document.createElement("div"); toastEl.className="toast";
      toastEl.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg><span></span>';
      document.body.appendChild(toastEl); }
    toastEl.querySelector("span").textContent=msg; toastEl.classList.add("show");
    clearTimeout(toastEl._t); toastEl._t=setTimeout(function(){ toastEl.classList.remove("show"); },2400);
  }

  // header shadow
  var header=document.querySelector(".site-header");
  if(header) window.addEventListener("scroll", function(){
    header.style.boxShadow = window.scrollY>10 ? "var(--shadow-sm)" : "none";
  }, {passive:true});

  renderAll();
})();
