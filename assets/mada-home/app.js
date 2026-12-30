'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const cats=window.MADAWIN_CATEGORIES, products=window.MADAWIN_PRODUCTS.filter(p=>p.available!==false&&!cats[p.category].hidden);
const find=slug=>products.find(p=>p.slug===slug);
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motion=()=>reduced.matches?'instant':'smooth';
const closeBtn='<button class="circle" data-close aria-label="Fechar">'+icon('close')+'</button>';
let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.madaFavorites||'[]'))}catch{}
const hero=$('.hero'), stories=all('.story'),photos=all('.photo'),bars=all('#segments button');
let index=0,auto=!reduced.matches,timer;
function schedule(){
 clearTimeout(timer);
 if(auto&&!document.hidden&&!$('dialog[open]')&&!document.activeElement.closest(".story"))timer=setTimeout(()=>show(index+1),6333);
}
function show(n){
 index=(n+stories.length)%stories.length;
 stories.forEach((el,i)=>{
   el.inert=index!==i;el.classList.toggle('active',index===i);
   photos[i].classList.toggle('active',index===i);
   bars[i].setAttribute('aria-current',i===index);
 });
 $('#current').textContent='0'+(1+index);
 schedule()
}
function playback(){
 $('#toggle').innerHTML=icon(auto?'pause':'play');
 $('#toggle').setAttribute('aria-label',auto?'Pausar carrossel':'Iniciar carrossel');
 schedule()
}
$('#toggle').onclick=()=>{auto=!auto;playback();};
function pauseFocus(e){if(e.target.closest(".story"))clearTimeout(timer)}
hero.addEventListener('focusin',pauseFocus);
hero.addEventListener('focusout',()=>setTimeout(schedule));
document.addEventListener('visibilitychange',schedule);
$('#back').onclick=()=>show(index-1);$('#forward').onclick=()=>show(index+1);
bars.forEach((b,i)=>b.onclick=()=>show(i));
hero.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.target.closest('.story'))hero.focus({preventScroll:true});show(index+(e.key==='ArrowLeft'?-1:1))}};
let touch;
hero.ontouchstart=e=>touch=e.touches.length===1?e.touches[0]:null;
hero.ontouchend=e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>42&&Math.abs(dx)>1.4*Math.abs(dy))show(index+(dx<0?1:-1));touch=null};
playback();show(0);
const featured=['terrazas-malbec','chandon-pass-rose','chivas-regal-1l','heineken-long-330','gin-larios-700','esporao-reserva','casa-perini-brut','corona-long-330','aperol-750','jack-daniels-fire-1l','verde-casal-garcia','weber-haus-premium'];
const ordered=[...new Set([...featured.map(find).filter(Boolean),...products])];
const firstRow=ordered.slice(0,12);
const favoriteSlugs=['freixenet-pinot-grigio','blue-moon-latao','casa-perini-aquarela','budweiser-long-330','nicolas-catena-zapata','gin-rocks-1l','spaten-long-355','terrazas-syrah','smirnoff-ice-275','bacardi-big-apple','quinta-bons-ventos-tto','brahma-duplo-malte'];
const secondRow=[...new Set([...favoriteSlugs.map(find).filter(Boolean),...ordered])].filter(p=>!firstRow.includes(p)).slice(0,12);
const price=p=>'<span class="price">'+(p.old_price>p.pix_price?'<s>'+money(p.old_price)+'</s>':'')+money(p.pix_price)+' <small>no Pix</small></span>';
const meta=p=>'<span class="meta">'+cats[p.category].title+' · '+p.name.split(' ').at(-1)+'</span>';
const fav=p=>'<button class="icon favorite" data-fav="'+p.slug+'" aria-label="Favoritar '+p.name+'" aria-pressed="'+saved.has(p.slug)+'">'+icon('heart')+'</button>';
const optimized=new Set(["heineken-long-330", "heineken-lata-350", "terrazas-syrah", "aperol-750", "pitu-limao", "pitu-mel-limao", "pe-branco", "weber-haus-premium", "esporao-reserva", "gin-rocks-1l", "bacardi-big-apple", "brahma-latao-473", "brahma-duplo-malte", "pe-tinto", "chivas-regal-1l", "nicolas-catena-zapata", "casa-perini-aquarela", "casa-perini-brut", "verde-casal-garcia", "spaten-long-355", "jack-daniels-fire-1l", "budweiser-long-330", "corona-long-330", "quinta-bons-ventos-tto", "smirnoff-ice-275", "freixenet-pinot-grigio", "chandon-pass-rose", "gin-larios-700", "blue-moon-latao", "amstel-latao-473", "quinta-bons-ventos-br", "intruso-branco", "terrazas-malbec"]);
function productImage(p){return optimized.has(p.slug)?'/assets/mada-home/img/'+p.slug+'.webp':'/assets/img/products/'+p.slug+'.jpg'}
function picture(p){return '<span class="picture"><img loading="lazy" src="'+productImage(p)+'" alt="">'+(p.old_price>p.pix_price?'<span class="badge">−'+Math.floor(100*(1-p.pix_price/p.old_price))+'%</span>':'')+'</span>'}
function card(p){return '<article class="card"><button class="product" data-item="'+p.slug+'">'+picture(p)+meta(p)+'<span class="name">'+p.name.replace(/\s+[0-9]+(?:ml|l)$/i,'')+'</span>'+price(p)+'</button>'+fav(p)+'</article>'}
const rail=$('#rail');
const favoritesRail=$('#favoritesRail');
rail.innerHTML=firstRow.map(card).join('');
favoritesRail.innerHTML=secondRow.map(card).join('');
if(!secondRow.length)$('#queridinhas').hidden=true;
function shift(rail,dir){
 if(rail.children.length<2)return;
 const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
 const end=rail.scrollWidth-rail.clientWidth;
 const x=rail.scrollLeft;
 rail.scrollTo({left:dir>0&&x>end-3?0:dir<0&&x<3?end:x+dir*step*Math.max(1,Math.floor((rail.clientWidth+10)/step)),behavior:motion()})
}
$('#prev').onclick=()=>shift(rail,-1);$('#nextProducts').onclick=()=>shift(rail,1);
$('#prevFavorites').onclick=()=>shift(favoritesRail,-1);$('#nextFavorites').onclick=()=>shift(favoritesRail,1);
const catalog=$('#catalog'),detail=$('#detail'),menu=$('#menuPanel'),query=$('#query'),extras=$('#extras'),age=$('#age');
const options={all:'Todos',...Object.fromEntries(Object.entries(cats).filter(([k,c])=>!c.hidden).map(([k,c])=>[k,c.title])),fav:'Favoritos'};
const filters=Object.entries(options).map(([k,v])=>'<button data-cat="'+k+'">'+v+'</button>').join('');
$('#filters').innerHTML=filters;
menu.innerHTML=closeBtn+'<h2>Menu</h2>'+filters.replace('>Todos<','>Catálogo completo<')+'<a href="#localizacao">Localização</a><a href="#adega">A adega</a><a href="#duvidas">Dúvidas</a>';
function normalize(text){return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
let active='all';
function draw(){
 const terms=normalize(query.value).split(/\s+/);
 const list=ordered.filter(p=>active==='all'||active===p.category||active==='fav'&&saved.has(p.slug)).filter(p=>terms.every(t=>normalize([p.name,p.category,...p.tags].join(' ')).includes(t)));
 $('#grid').innerHTML=list.length?list.map(card).join(''):'<div class="empty"><p>'+(active==='fav'&&!saved.size?'Toque no coração para guardar suas bebidas favoritas.':'Nenhuma bebida encontrada nesta seleção.')+'</p><button class="link" data-cat="all">Ver todos os produtos</button></div>'
}
function openCatalog(cat,search){
 active=cat;query.value='';$('#title').textContent=cat==='all'?'Catálogo':options[cat];
 all('#filters button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.cat===cat));draw();
 if(!catalog.open)catalog.showModal();
 catalog.scrollTop=0;
 $('#filters [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
 if(search)query.focus({preventScroll:true});else if(!$('#filters').contains(document.activeElement))$('#catalog [data-close]').focus({preventScroll:true});
}
query.oninput=()=>{draw();catalog.scrollTop=0};
function info(p){
 detail.innerHTML=closeBtn+'<div class="detail"><div class="card">'+picture(p)+fav(p)+'</div><div>'+meta(p)+'<h2>'+p.name+'</h2>'+price(p)+'<p>'+p.credit_price+'<br>'+(p.installments||'')+'<br>Consulte o estoque com a loja.</p><button class="gold" data-wa="'+p.slug+'">'+icon('wa')+'Pedir no WhatsApp</button><a class="link ifood-link" href="https://www.ifood.com.br/delivery/recife-pe/mada-wine--beer-madalena/0f98f004-eb88-416a-9e51-d066996ce5a2" target="_blank" rel="noopener">Ver no iFood</a></div></div>';
 detail.showModal()
}
function syncFav(){
 $('#saved').classList.toggle('has',saved.size>0);
 all('[data-fav]').forEach(el=>el.setAttribute('aria-pressed',saved.has(el.dataset.fav)))
}
syncFav();
function dropdown(on){extras.hidden=!on;$('#more').setAttribute('aria-expanded',on)}
$('#menuButton').onclick=()=>menu.showModal();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!extras.hidden){dropdown(false);$('#more').focus()}});
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(e.target.tagName==='DIALOG'&&e.target!==age){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}
 if(el===$('#more')){dropdown(extras.hidden);return}
 dropdown(false);
 if(!el)return;
 if(el.hasAttribute('data-close')){el.closest('dialog').close();return}
 if(menu.open&&menu.contains(el))menu.close();
 const d=el.dataset;
 if(d.cat){
   if(el.tagName==='A'&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))return;
   e.preventDefault();openCatalog(d.cat,el.hasAttribute('data-search'));
 }
 if(d.item)info(find(d.item));
 if(d.fav){
   if(saved.has(d.fav))saved.delete(d.fav);else saved.add(d.fav);
   try{localStorage.madaFavorites=JSON.stringify([...saved])}catch{}
   syncFav();if(active==='fav'&&catalog.open)draw()
 }
 if(d.wa!==undefined){
   const p=find(d.wa);
   const url='https://wa.me/5581989044164?text='+encodeURIComponent(p?'Olá, Mada! Gostaria de confirmar a disponibilidade de '+p.name+' por '+money(p.pix_price)+' no Pix.':'Olá, Mada! Gostaria de consultar os produtos e a disponibilidade.');
   window.open(url,'_blank','noopener,noreferrer');
 }
 schedule()
});
all('dialog').forEach(d=>d.addEventListener('close',schedule));
let ageConfirmed=false;
try{ageConfirmed=localStorage.getItem('mada-age-ok')==='yes'}catch{}
if(!ageConfirmed){age.showModal();schedule()}
age.addEventListener('cancel',e=>e.preventDefault());
$('#confirmAge').onclick=()=>{try{localStorage.setItem('mada-age-ok','yes')}catch{}age.close()};
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&e.target.closest('.picture')){e.target.hidden=true;e.target.parentElement.classList.add('no-picture')}},true);


