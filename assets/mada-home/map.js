/* Localização da loja. Mesmo padrão Leaflet + OpenStreetMap da SoproLife. */
(function () {
  'use strict';
  const point = [-8.058221, -34.906619];
  const mini = document.getElementById('miniMap');
  const large = document.getElementById('largeMap');
  const modal = document.getElementById('mapDialog');
  const openers = Array.from(document.querySelectorAll('[data-open-map]'));
  if (!mini || !large || !modal) return;
  let leafletPromise, miniMap, largeMap, previousFocus;
  const osmLink = 'https://www.openstreetmap.org/?mlat=-8.058221&mlon=-34.906619#map=18/-8.058221/-34.906619';
  const directions = 'https://www.google.com/maps/dir/?api=1&destination=MADAWINEBEER%2C%20Rua%20Benfica%20845%2C%20Madalena%2C%20Recife%20PE&destination_place_id=ChIJi08zJQAZqwcR8Y0voC7jonI';

  function resource(tag, url) {
    return new Promise((resolve, reject) => {
      const node = document.createElement(tag);
      if (tag === 'link') { node.rel = 'stylesheet'; node.href = url; }
      else { node.src = url; node.async = true; }
      node.crossOrigin = 'anonymous';
      const timeout = setTimeout(() => { node.remove(); reject(new Error('Tempo de carregamento excedido')); }, 12000);
      node.onload = () => { clearTimeout(timeout); resolve(); };
      node.onerror = () => { clearTimeout(timeout); node.remove(); reject(new Error('Mapa indisponível')); };
      document.head.appendChild(node);
    });
  }
  function loadLeaflet() {
    if (window.L && window.L.map && leafletPromise) return leafletPromise;
    if (!leafletPromise) leafletPromise = Promise.all([
      resource('link', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'),
      resource('script', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js')
    ]).then(() => { if (!window.L || !window.L.map) throw new Error('Leaflet indisponível'); })
      .catch(error => { leafletPromise = null; throw error; });
    return leafletPromise;
  }
  function status(node, message, link) {
    const messageNode = document.getElementById(node.id + 'Status');
    if (!messageNode) return;
    messageNode.replaceChildren();
    if (!message) { messageNode.hidden = true; return; }
    messageNode.hidden = false;
    messageNode.append(document.createTextNode(message));
    if (link) {
      const a = document.createElement('a');
      a.href = osmLink; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Abrir mapa alternativo';
      messageNode.append(a);
    }
  }
  function makeMap(node, interactive) {
    const L = window.L;
    const map = L.map(node, {
      zoomControl: interactive, scrollWheelZoom: interactive, dragging: interactive,
      touchZoom: interactive, doubleClickZoom: interactive, boxZoom: interactive,
      keyboard: interactive, tapHold: interactive, attributionControl: true
    }).setView(point, interactive ? 17 : 16);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    let loaded = 0;
    tiles.on('tileload', () => { loaded++; status(node, ''); });
    tiles.on('tileerror', () => { if (!loaded) status(node, 'Mapa temporariamente indisponível.', interactive); });
    tiles.on('load', () => { if (loaded) status(node, ''); });
    const pin = L.divIcon({
      className: 'mada-map-marker', html: '<span class="mada-pin-dot"></span>',
      iconSize: [42, 46], iconAnchor: [21, 42], popupAnchor: [0, -36], tooltipAnchor: [0, -35]
    });
    const marker = L.marker(point, {
      icon: pin, title: 'Mada Wine & Beer', alt: 'Mada Wine & Beer',
      interactive, keyboard: interactive
    }).addTo(map);
    marker.bindTooltip('Mada Wine &amp; Beer', { permanent: true, direction: 'top', className: 'mada-map-label', opacity: 1 });
    if (interactive) marker.bindPopup('<strong>Mada Wine &amp; Beer</strong><p>Rua Benfica, 845 · Madalena</p><a href="' + directions + '" target="_blank" rel="noopener">Como chegar</a>');
    if (window.ResizeObserver) new ResizeObserver(() => {
      if (node.getClientRects().length) map.invalidateSize({ pan: false });
    }).observe(node);
    return map;
  }
  function initMini() {
    if (miniMap) return;
    loadLeaflet().then(() => { if (!miniMap) miniMap = makeMap(mini, false); })
      .catch(() => status(mini, 'Mapa temporariamente indisponível. Toque para ampliar.', false));
  }
  function openMap() {
    if (modal.open) return;
    previousFocus = document.activeElement;
    modal.showModal();
    modal.querySelector('[data-close]').focus();
    loadLeaflet().then(() => {
      if (!modal.open) return;
      if (!largeMap) largeMap = makeMap(large, true);
      requestAnimationFrame(() => { largeMap.invalidateSize({ pan: false }); largeMap.setView(point, 17); });
    }).catch(() => status(large, 'Não foi possível carregar o mapa.', true));
  }
  openers.forEach(button => button.addEventListener('click', openMap));
  modal.addEventListener('close', () => { if (previousFocus) previousFocus.focus({preventScroll:true}); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); initMini(); }
    }, {rootMargin: '220px'});
    observer.observe(mini);
  } else initMini();
})();
