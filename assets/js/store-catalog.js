(function () {
  const CATS     = window.MADAWIN_CATEGORIES || {};
  const ALL_PRODUCTS = window.MADAWIN_PRODUCTS || [];

  // ===== KITS-OFF ==========================================================
  // Uma categoria marcada com "hidden": true em store-data.js desaparece de
  // todo o site público (menu, home, filtros, busca, carrossel e vitrine),
  // mas os dados continuam no catálogo para reativação futura.
  function isHiddenCat(slug) {
    return !!(CATS[slug] && CATS[slug].hidden === true);
  }

  // Categorias visíveis, na ordem original do catálogo.
  const VISIBLE_CATS = Object.keys(CATS).filter(function (slug) {
    return !isHiddenCat(slug);
  });

  // Daqui para baixo o site só enxerga produtos de categorias visíveis.
  const PRODUCTS = ALL_PRODUCTS.filter(function (p) {
    return !isHiddenCat(p.category);
  });

  // Remove do menu de categorias os links que apontam para categorias ocultas.
  function stripHiddenNavLinks() {
    Object.keys(CATS).forEach(function (slug) {
      if (!isHiddenCat(slug)) return;
      document
        .querySelectorAll('.category-nav a[href="/' + slug + '/"], .nav-scroll a[href="/' + slug + '/"]')
        .forEach(function (a) { a.remove(); });
    });
  }
  // =========================================================================
  const WA_BASE  = "https://wa.me/5581989044164?text=";
  // Pedido direcionado para o WhatsApp da loja; iFood fica como segunda opção.
  const IFOOD_URL = "https://www.ifood.com.br/delivery/recife-pe/mada-wine--beer-madalena/0f98f004-eb88-416a-9e51-d066996ce5a2";

  // Foto representativa de cada categoria (usa uma foto real já existente).
  const CAT_PHOTO = {
    vinhos: "luigi-bosca-malbec",
    cervejas: "heineken-long-330",
    espumantes: "chandon-brut",
    whisky: "chivas-regal-1l",
    vodka: "smirnoff-998",
    gin: "gin-larios-700",
    destilados: "bacardi-branca-980"
  };

  // Silhuetas de linha (substituem o emoji "infantil" no card sem foto)
  var LINE_ICONS = {
    vinhos: '<path d="M10 2.5h4M11 2.5v2.8c0 .7-.2 1.3-.7 1.9L9.1 8.7c-.5.6-.7 1.2-.7 1.9V19.5A1.6 1.6 0 0 0 10 21.1h4A1.6 1.6 0 0 0 15.6 19.5V10.5c0-.7-.2-1.3-.7-1.9l-1.2-1.5c-.5-.6-.7-1.2-.7-1.9V2.5"/><path d="M8.4 13h7.2"/>',
    cervejas: '<path d="M7 7.5h8.5v12.5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7.5z"/><path d="M15.5 9.5H18a1.6 1.6 0 0 1 1.6 1.6v3.6A1.6 1.6 0 0 1 18 16.3h-2.5"/><path d="M7 7.5c0-1.7 1.1-2.8 2.8-2.8S12.6 5.8 12.6 7.5"/>',
    espumantes: '<path d="M8.5 3.5l1 6.2a2 2 0 0 0 1.5 1.6V20M8.5 20h4"/><path d="M15.5 3.5l-1 6.2a2 2 0 0 1-1.5 1.6"/>',
    whisky: '<path d="M6.5 6.5h11l-1.1 12.4a1 1 0 0 1-1 .9H8.6a1 1 0 0 1-1-.9L6.5 6.5z"/><path d="M8 12.5c2.2-1.1 5.8-1.1 8 0"/>',
    destilados: '<path d="M10 2.5h4M11 2.5v2.8c0 .7-.2 1.3-.7 1.9L9.1 8.7c-.5.6-.7 1.2-.7 1.9V19.5A1.6 1.6 0 0 0 10 21.1h4A1.6 1.6 0 0 0 15.6 19.5V10.5c0-.7-.2-1.3-.7-1.9l-1.2-1.5c-.5-.6-.7-1.2-.7-1.9V2.5"/>',
    kits: '<rect x="4" y="9.5" width="16" height="11" rx="1.2"/><path d="M4 13.5h16M12 9.5v11M12 9.5C10 6 6.5 6.3 6.5 8.3S9.8 9.5 12 9.5zM12 9.5C14 6 17.5 6.3 17.5 8.3S14.2 9.5 12 9.5z"/>'
  };
  LINE_ICONS.vodka = LINE_ICONS.destilados;
  LINE_ICONS.gin   = LINE_ICONS.destilados;

  function lineIcon(cat) {
    var p = LINE_ICONS[cat] || LINE_ICONS.destilados;
    return '<svg class="mw-bottle-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
      + 'stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  function brl(v) {
    return Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function offPct(old_price, pix_price) {
    if (!old_price || !pix_price || old_price <= pix_price) return 0;
    return Math.round(((old_price - pix_price) / old_price) * 100);
  }

  function waMsg(name) {
    return WA_BASE + encodeURIComponent("Olá! Tenho uma dúvida sobre: " + name + " — Mada Wine & Beer");
  }

  // Produto sem estoque na tabela do proprietário: segue visível (com foto),
  // mas recebe selo "Indisponível" e perde o botão de compra.
  function isOut(p) {
    return p.available === false;
  }

  // Indisponível vai sempre para o fim de qualquer listagem, preservando a
  // ordem relativa original dentro de cada grupo (ordenação estável).
  function availableFirst(list) {
    var ok = [], out = [];
    list.forEach(function (p) { (isOut(p) ? out : ok).push(p); });
    return ok.concat(out);
  }

  // Dados estruturados dos produtos à venda (gerados do store-data.js, então
  // preço e disponibilidade acompanham sempre o que está na página).
  function productSchema(slug, list) {
    var base = "https://madawin.com.br";
    var url  = base + "/" + slug + "/";
    var el = document.createElement("script");
    el.type = "application/ld+json";
    el.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "ItemList",
      itemListElement: list.filter(function (p) { return !isOut(p); }).map(function (p, i) {
        return { "@type": "ListItem", position: i + 1, item: {
          "@type": "Product", name: p.name, url: url,
          image: base + (p.image || "/assets/img/products/" + p.slug + ".jpg"),
          offers: { "@type": "Offer", price: Number(p.pix_price).toFixed(2), priceCurrency: "BRL",
            availability: "https://schema.org/InStock", url: url,
            seller: { "@id": base + "/#loja" } }
        } };
      })
    });
    document.head.appendChild(el);
  }

  // Mensagem de pedido já com o produto e o preço do site.
  function waPedido(p) {
    return WA_BASE + encodeURIComponent("Olá! Quero pedir pelo site: " + p.name
      + " (" + brl(p.pix_price) + " no PIX). Está disponível?");
  }

  function productCard(p) {
    const icon = (CATS[p.category] && CATS[p.category].icon) ? CATS[p.category].icon : "🍷";
    const out  = isOut(p);
    const off  = offPct(p.old_price, p.pix_price);
    const badge = out
      ? '<div class="mw-off-badge mw-off-badge--out">Indisponível</div>'
      : (off >= 5 ? '<div class="mw-off-badge">' + off + '% OFF</div>' : "");
    const imgSrc = p.image || ("/assets/img/products/" + p.slug + ".jpg");
    // Fallback elegante sempre presente; a foto real fica por cima e só
    // aparece se carregar (senão o <img> se remove e mostra o fallback).
    const visual = '<div class="mw-fallback">'
      + '<span class="mw-fallback__icon">' + lineIcon(p.category) + '</span>'
      + '<small>Foto sob consulta</small>'
      + '</div>'
      + '<img class="mw-photo" src="' + imgSrc + '" alt="' + p.name.replace(/"/g, "&quot;") + '" '
      + 'loading="lazy" onerror="this.remove();">';
    return '<article class="mw-price-card' + (out ? ' is-unavailable' : '') + '"'
      + ' data-cat="' + p.category + '">'
      + '<div class="mw-price-card__image">' + badge + visual + '</div>'
      + '<div class="mw-price-card__body">'
      + '<div class="mw-price-card__meta">' + (p.tags || []).join(" · ") + '</div>'
      + '<div class="mw-price-card__name">' + p.name + '</div>'
      + '<div class="mw-price-block">'
      + (p.old_price ? '<div class="mw-old-price">De: ' + brl(p.old_price) + '</div>' : "")
      + '<div class="mw-main-price">por: <strong>' + brl(p.pix_price) + '</strong> <span>no PIX</span></div>'
      + '</div>'
      + '<div class="mw-card-actions">'
      + (out
          ? '<span class="mw-btn mw-btn--out" aria-disabled="true">Indisponível no momento</span>'
            + '<a class="mw-btn mw-btn--sec" href="' + waMsg(p.name) + '" target="_blank" rel="noopener">💬 Dúvida no WhatsApp</a>'
          : '<a class="mw-btn mw-btn--main" href="' + waPedido(p) + '" target="_blank" rel="noopener">💬 Pedir no WhatsApp</a>'
            + '<a class="mw-btn mw-btn--sec" href="' + IFOOD_URL + '" target="_blank" rel="noopener">Ver no iFood</a>')
      + '</div></div></article>';
  }

  function categoryCard(slug, cat) {
    var photo = CAT_PHOTO[slug];
    var media = photo
      ? '<div class="mw-category-card__icon mw-category-card__icon--photo">'
          + '<img src="/assets/img/products/' + photo + '.jpg" alt="' + cat.title + '" loading="lazy" onerror="this.remove();">'
          + '<span class="mw-cat-emoji">' + cat.icon + '</span>'
        + '</div>'
      : '<div class="mw-category-card__icon">' + cat.icon + '</div>';
    return '<a class="mw-category-card" href="/' + slug + '/">'
      + media
      + '<div class="mw-category-card__title">' + cat.title + '</div>'
      + '<div class="mw-category-card__text">' + cat.subtitle + '</div>'
      + '</a>';
  }

  function getQuery(name) {
    return new URLSearchParams(location.search).get(name) || "";
  }

  function normalize(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  // Escapa texto para inserção segura no HTML do dropdown (evita quebra de layout).
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Produtos cujo nome / categoria / tags contêm o termo buscado.
  function searchProducts(q) {
    var nq = normalize(q).trim();
    if (!nq) return [];
    var matches = PRODUCTS.filter(function (p) {
      var hay = normalize([p.name, p.category, (p.tags || []).join(" ")].join(" "));
      return hay.indexOf(nq) !== -1;
    });
    return availableFirst(matches);
  }

  // Decide para qual categoria mandar o usuário e navega.
  function goSearch(q) {
    var raw = (q || "").trim();
    if (!raw) return;
    var nq = normalize(raw);

    // 1) Termo é o nome/slug de uma categoria visível -> abre a categoria inteira.
    for (var i = 0; i < VISIBLE_CATS.length; i++) {
      var slug = VISIBLE_CATS[i];
      if (normalize(slug).indexOf(nq) !== -1 || normalize(CATS[slug].title).indexOf(nq) !== -1) {
        location.href = "/" + slug + "/";
        return;
      }
    }

    // 2) Termo casa com produtos -> abre a categoria com mais resultados, já filtrada.
    var matches = searchProducts(raw);
    if (matches.length) {
      var counts = {};
      matches.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
      var best = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0];
      location.href = "/" + best + "/?q=" + encodeURIComponent(raw);
      return;
    }

    // 3) Sem resultados -> leva a vinhos com o termo (a página mostra "0 produtos").
    location.href = "/vinhos/?q=" + encodeURIComponent(raw);
  }

  // Autocomplete da barra de busca do topo (#productSearch / #searchResults).
  function wireHeaderSearch() {
    var form    = document.getElementById("productSearchForm");
    var input   = document.getElementById("productSearch");
    var results = document.getElementById("searchResults");
    if (!form || !input) return;

    function close() { if (results) { results.classList.remove("is-open"); results.innerHTML = ""; } }

    function render() {
      if (!results) return;
      var q = input.value.trim();
      if (!q) { close(); return; }
      var list = searchProducts(q).slice(0, 8);
      if (!list.length) {
        results.innerHTML = '<div class="search-empty">Nenhum item encontrado. Tente vinho, cerveja, whisky, gin...</div>';
        results.classList.add("is-open");
        return;
      }
      results.innerHTML = list.map(function (p) {
        var icon = (CATS[p.category] && CATS[p.category].icon) || "🍷";
        var title = (CATS[p.category] && CATS[p.category].title) || p.category;
        var img = p.image || ("/assets/img/products/" + p.slug + ".jpg");
        // Foto real por cima; se não carregar, ela se remove e o emoji aparece.
        return '<button type="button" class="search-result-item" data-slug="' + esc(p.slug) + '" data-cat="' + esc(p.category) + '">'
          + '<span class="mw-sr-thumb">'
          +   '<span class="mw-sr-emoji" aria-hidden="true">' + icon + '</span>'
          +   '<img class="mw-sr-img" src="' + esc(img) + '" alt="" loading="lazy" onerror="this.remove();">'
          + '</span>'
          + '<span class="mw-sr-text"><strong>' + esc(p.name) + '</strong><small>' + esc(title)
          +   (isOut(p) ? ' <em class="mw-sr-out">• indisponível</em>' : '') + '</small></span>'
          + '</button>';
      }).join("");
      results.querySelectorAll("[data-slug]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var prod = list.filter(function (p) { return p.slug === btn.dataset.slug; })[0];
          location.href = "/" + btn.dataset.cat + "/?q=" + encodeURIComponent(prod ? prod.name : input.value);
        });
      });
      results.classList.add("is-open");
    }

    input.addEventListener("input", render);
    input.addEventListener("focus", render);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      goSearch(input.value);
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".search-box")) close();
    });
  }

  function buildHome() {
    var best = document.getElementById("mw-best-offers-grid");
    var feat = document.getElementById("mw-featured-grid");
    if (best) {
      best.innerHTML = VISIBLE_CATS.map(function(slug){ return categoryCard(slug, CATS[slug]); }).join("");
    }
    if (feat) {
      var featured = VISIBLE_CATS.reduce(function(acc, slug){
        var ofCat = availableFirst(PRODUCTS.filter(function(p){ return p.category === slug; }));
        return acc.concat(ofCat.slice(0, 2));
      }, []);
      featured = availableFirst(featured).slice(0, 12);
      feat.innerHTML = featured.map(productCard).join("");
    }
    var form  = document.getElementById("mw-home-search-form");
    var input = document.getElementById("mw-home-search-input");
    if (form && input) {
      form.addEventListener("submit", function(e){
        e.preventDefault();
        goSearch(input.value);
      });
    }
  }

  function buildCategoryPage() {
    var container = document.getElementById("mw-category-grid");
    if (!container) return;

    var slug = document.body.dataset.category;

    // KITS-OFF: a página da categoria oculta continua existindo (nada foi
    // apagado), mas não mostra produtos nem grade vazia — só um aviso curto
    // com caminho de volta, para quem chegar por link antigo ou buscador.
    if (isHiddenCat(slug)) {
      var cat   = CATS[slug] || {};
      var hTtl  = document.getElementById("mw-category-title");
      var hSub  = document.getElementById("mw-category-subtitle");
      var hCnt  = document.getElementById("mw-category-count");
      var hBox  = document.getElementById("mw-filters");
      if (hTtl) hTtl.textContent = cat.title || "Categoria";
      if (hSub) hSub.textContent = "Temporariamente sem itens disponíveis.";
      if (hCnt) hCnt.textContent = "";
      // Esconde a coluna de filtros inteira para não sobrar espaço vazio.
      var side = hBox && hBox.closest(".mw-sidebar");
      if (side) side.style.display = "none";
      var layout = container.closest(".mw-catalog-layout");
      if (layout) layout.classList.add("mw-catalog-layout--solo");
      document.body.classList.add("mw-page--solo");
      container.className = "mw-empty-cat";
      container.innerHTML =
        '<p class="mw-empty-cat__text">Não temos ' + (cat.title || "itens").toLowerCase()
        + ' disponíveis no momento. Veja nossas outras categorias ou fale com a gente.</p>'
        + '<div class="mw-empty-cat__actions">'
        +   '<a class="mw-btn mw-btn--solid" href="/">Ver todas as categorias</a>'
        +   '<a class="mw-btn mw-btn--sec" href="' + WA_BASE
        +     encodeURIComponent("Olá! Gostaria de consultar as bebidas disponíveis na Mada Wine & Beer.")
        +     '" target="_blank" rel="noopener">\uD83D\uDCAC Falar no WhatsApp</a>'
        + '</div>';
      var cForm = document.getElementById("mw-cat-search-form");
      if (cForm) cForm.style.display = "none";
      return;
    }

    var list = availableFirst(PRODUCTS.filter(function(p){ return p.category === slug; }));
    var q    = getQuery("q").toLowerCase().trim();
    if (q) {
      list = list.filter(function(p){
        return p.name.toLowerCase().indexOf(q) !== -1 ||
               (p.tags || []).join(" ").toLowerCase().indexOf(q) !== -1;
      });
    }

    var count    = document.getElementById("mw-category-count");
    var title    = document.getElementById("mw-category-title");
    var subtitle = document.getElementById("mw-category-subtitle");
    if (title)    title.textContent    = (CATS[slug] && CATS[slug].title)    || "Categoria";
    if (subtitle) subtitle.textContent = (CATS[slug] && CATS[slug].subtitle) || "";
    if (count)    count.textContent    = list.length + " produto(s) encontrado(s)";

    var filtersWrap = document.getElementById("mw-filters");
    if (filtersWrap) {
      var tags = [];
      list.forEach(function(p){ (p.tags||[]).forEach(function(t){ if(tags.indexOf(t)===-1) tags.push(t); }); });
      filtersWrap.innerHTML = '<button class="mw-filter-chip is-active" type="button" data-tag="">Todos</button>'
        + tags.map(function(t){ return '<button class="mw-filter-chip" type="button" data-tag="' + t + '">' + t + '</button>'; }).join("");
      filtersWrap.querySelectorAll(".mw-filter-chip").forEach(function(btn){
        btn.addEventListener("click", function(){
          filtersWrap.querySelectorAll(".mw-filter-chip").forEach(function(x){ x.classList.remove("is-active"); });
          btn.classList.add("is-active");
          var tag      = btn.dataset.tag;
          var filtered = tag ? list.filter(function(p){ return (p.tags||[]).indexOf(tag) !== -1; }) : list;
          filtered = availableFirst(filtered);
          container.innerHTML = filtered.map(productCard).join("");
          if (count) count.textContent = filtered.length + " produto(s) encontrado(s)";
        });
      });
    }

    container.innerHTML = list.map(productCard).join("");
    if (!q) productSchema(slug, list);

    var sForm  = document.getElementById("mw-cat-search-form");
    var sInput = document.getElementById("mw-cat-search-input");
    if (sForm && sInput) {
      if (q) sInput.value = q;
      sForm.addEventListener("submit", function(e){
        e.preventDefault();
        var qq = sInput.value.trim();
        location.href = location.pathname + (qq ? "?q=" + encodeURIComponent(qq) : "");
      });
    }
  }

  // Slugs com foto real -> alimentam o carrossel "Destaques da loja".
  // Acrescente o slug aqui quando subir uma nova foto em /assets/img/products/.
  var PHOTO_SLUGS = [
    "jw-red-1l","chivas-regal-1l","grand-old-parr-1l","grand-old-parr-750","jack-daniels-fire-1l",
    "chandon-brut","chandon-pass-rose","casa-perini-brut","casa-perini-moscatel","casa-perini-aquarela",
    "luigi-bosca-malbec","terrazas-malbec","terrazas-syrah","esporao-reserva","casillero-diablo-pedro",
    "casal-garcia-sweet","verde-casal-garcia","sea-sun-rose","aperol-750","bacardi-branca-980",
    "bacardi-big-apple","smirnoff-998","smirnoff-ice-275","gin-larios-700","gin-rocks-1l",
    "heineken-long-330",
    "spaten-long-355","eisenbahn-pilsen","devassa-latao","weber-haus-premium","vinha-grande-tto",
    "chandon-baby-brut","gin-intencion-morango",
    "stella-long-330","budweiser-long-330","smirnoff-ice-269","smirnoff-ice-green-269",
    "gin-intencion-maca","pitu-latao-473","campo-largo","rio-sol-moscatel","rio-sol-demi-sec",
    "freixenet-pinot-grigio","nicolas-catena-zapata","pe-branco","pe-tinto",
    "quinta-bons-ventos-tto","quinta-bons-ventos-br","intruso-branco",
    "brahma-latao-473","amstel-latao-473","corona-long-330","blue-moon-latao",
    "pitu-mel-limao","pitu-limao","heineken-lata-350","brahma-duplo-malte"
  ];

  function buildCarousel() {
    var track = document.getElementById("mw-carousel-track");
    if (!track) return;
    var bySlug = {};
    PRODUCTS.forEach(function (p) { bySlug[p.slug] = p; });
    var list = availableFirst(PHOTO_SLUGS.map(function (s) { return bySlug[s]; }).filter(Boolean));
    if (!list.length) { var sec0 = document.getElementById("mw-carousel-section"); if (sec0) sec0.style.display = "none"; return; }

    // Lista duplicada => loop contínuo (passa sozinho sem "rebobinar"), estilo casadabebida.
    track.innerHTML = list.concat(list).map(productCard).join("");

    var sec  = document.getElementById("mw-carousel-section");
    var prev = sec && sec.querySelector(".mw-carousel__nav--prev");
    var next = sec && sec.querySelector(".mw-carousel__nav--next");
    function step() { return Math.max(248, track.clientWidth * 0.8); }

    // Reseta de forma invisível ao passar da metade (as duas metades são iguais).
    track.addEventListener("scroll", function () {
      var half = track.scrollWidth / 2;
      if (track.scrollLeft >= half) track.scrollLeft -= half;
      else if (track.scrollLeft <= 0) track.scrollLeft += half;
    });

    // Auto-avanço com pausa no hover/toque.
    var timer = null;
    function advance() { track.scrollBy({ left: 266, behavior: "smooth" }); }
    function play()  { if (!timer) timer = setInterval(advance, 3000); }
    function pause() { if (timer) { clearInterval(timer); timer = null; } }
    play();
    ["mouseenter", "focusin", "touchstart"].forEach(function (ev) { track.addEventListener(ev, pause); });
    ["mouseleave", "touchend"].forEach(function (ev) { track.addEventListener(ev, play); });

    function manual(dir) { pause(); track.scrollBy({ left: dir * step(), behavior: "smooth" }); setTimeout(play, 6000); }
    if (prev) prev.addEventListener("click", function () { manual(-1); });
    if (next) next.addEventListener("click", function () { manual( 1); });
  }

  // Guias: <div data-mw-slugs="a,b,c"> mostra os cards desses produtos à venda.
  function buildGuideCards() {
    document.querySelectorAll("[data-mw-slugs]").forEach(function (box) {
      var items = box.dataset.mwSlugs.split(",").map(function (s) {
        return PRODUCTS.filter(function (p) { return p.slug === s && !isOut(p); })[0];
      }).filter(Boolean);
      if (items.length) box.innerHTML = items.map(productCard).join("");
      else box.parentNode.remove();
    });
  }

  document.addEventListener("DOMContentLoaded", function(){
    buildGuideCards();
    stripHiddenNavLinks();
    wireHeaderSearch();
    buildHome();
    buildCarousel();
    buildCategoryPage();
  });
})();
