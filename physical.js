/* Procedural printed carriers; the investigation and source boundaries remain intact. */
(()=>{'use strict';
const root=document.getElementById('app'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const file=location.pathname.split('/').pop().replace('.html','')||'index',theme={manor:'estate',gazette:'press',forum:'community',ward:'workshop',lucy:'journal',collins:'property',society:'museum',board:'board',graph:'graph',timeline:'timeline'}[file]||'desk';
let focusBack=null,flip=false,comparison=[],turnTimer=0,lastKey='',restoreFrame=0;
function readComparison(){try{const v=JSON.parse(GH.state().note['physical:compare']?.text||'[]');return Array.isArray(v)?v.filter(p=>p&&typeof p.image==='string'&&/^[a-z0-9_-]+$/i.test(p.image)).slice(-2).map(p=>({...p,caption:String(p.caption||'照片').slice(0,200),source:String(p.source||'已保存的照片').slice(0,200),crop:p.crop===true})):[];}catch(_){return [];}}
comparison=readComparison();
let memory={};try{memory=JSON.parse(sessionStorage.getItem('gh-flow-scroll')||'{}');}catch(_){}
const world=document.createElement('div');world.id='physical-world';world.setAttribute('aria-hidden','true');world.innerHTML='<div class="environment-light"></div><div class="environment-grain"></div><div class="environment-vignette"></div>';document.body.prepend(world);
const key=()=>location.pathname+location.hash;
function remember(){if(theme!=='community')return;const main=document.querySelector('.site-layout');if(main)memory[lastKey||key()]=main.scrollTop;try{sessionStorage.setItem('gh-flow-scroll',JSON.stringify(memory));}catch(_){}}
document.addEventListener('scroll',e=>{if(e.target.matches?.('.forum .site-layout'))remember();},true);window.addEventListener('pagehide',remember);
function mount(){
 document.body.classList.add('printed');document.body.dataset.stage=theme;document.body.dataset.surfaceReady='0';document.documentElement.style.scrollBehavior=document.body.dataset.motion==='off'?'auto':'';
 setupMaterials();
 queueBoardThreads();
 if(!oakReady&&root.querySelector('[data-pid="P04"]')){oakReady=true;document.body.style.setProperty('--oak-image','url("'+Engrave.get('object-oak')+'")');}
 const emblem=document.querySelector('.brand-emblem');if(emblem)emblem.innerHTML='<img src="'+Material.iconSource('emblem-'+({press:'stamp',estate:'house',museum:'ship',journal:'leaf',workshop:'tool',property:'office',community:'forum'}[theme]||'house'))+'" alt="" aria-hidden="true">';
 const rail=root.querySelector('.tools'),carrier=root.querySelector('.site-sheet,.desk-sheet');if(theme==='community'&&carrier&&!carrier.querySelector('.crt-bezel')){const bezel=document.createElement('span');bezel.className='crt-bezel';bezel.setAttribute('aria-hidden','true');carrier.append(bezel);}if(rail&&carrier){if(theme==='community'){if(carrier.nextElementSibling!==rail)carrier.after(rail);rail.classList.add('outside-screen');}else{const foot=carrier.querySelector('.site-footer,.case-footer'),destination=foot||carrier;if(rail.parentElement!==destination||destination.lastElementChild!==rail)destination.append(rail);}}
 if(file==='index'){const h=root.querySelector('.cover-type h1');if(h&&!h.querySelector('.ink-registration')){const t=document.createElement('span');t.className='ink-registration';t.setAttribute('aria-hidden','true');t.textContent=h.textContent;h.append(t);}document.body.dataset.surfaceReady='1';return;}
 document.querySelectorAll('img').forEach((im,i)=>{if(im.closest('#gh-support,.gh-afterword,#physical-world,.brand-emblem,.brand-wordmark,.physical-puzzle,.physical-map,.puzzle,.physical-diagram-zoom,#modal')||/etch|sketch|botanical/.test(im.getAttribute('src')||''))return;if(im.closest('.photo'))return;im.classList.add('physical-print');im.style.setProperty('--print-angle',((i%3)-1)*.35+'deg');});
 document.querySelectorAll('.photo').forEach((f,i)=>{if(f.dataset.physical)return;f.dataset.physical='1';f.classList.toggle('engraving-sheet',!f.querySelector('img[data-source-photo]'));f.style.setProperty('--paper-angle',((i%3)-1)*.35+'deg');const b=f.querySelector('button[data-act="zoom"]');if(b){const n=document.createElement('button');n.type='button';n.className='photo-handling';n.dataset.pickPhoto='1';n.dataset.image=b.dataset.image;n.dataset.caption=b.dataset.caption;n.dataset.crop=b.dataset.crop;n.textContent='拿起 · 翻面 · 对照';f.append(n);}});
 document.querySelectorAll('.photo').forEach((f,i)=>{if(f.querySelector('.mount-hardware'))return;const b=f.querySelector('button[data-act=zoom]');if(!b)return;const holder=document.createElement('div');holder.className='photo-image-wrap';b.before(holder);holder.append(b);for(const type of [i%3===1?'clip':'tape','corner']){const m=document.createElement('span');m.className='mount-hardware mount-'+type;m.setAttribute('aria-hidden','true');holder.append(m);}});
 document.querySelectorAll('img.physical-print').forEach((im,i)=>{if(im.closest('.print-mount,.crop-view'))return;const m=document.createElement('div');m.className='print-mount';im.before(m);m.append(im);for(const type of [i%3===1?'clip':'tape','corner']){const a=document.createElement('span');a.className='mount-hardware mount-'+type;a.setAttribute('aria-hidden','true');m.append(a);}});
 document.querySelectorAll('.floorplan-map').forEach(n=>{if(n.dataset.physical)return;n.dataset.physical='1';n.setAttribute('role','group');n.innerHTML='<figure class="physical-map"><img src="'+Engrave.get('floorplan')+'" alt="庄园一层通路示意：书房侧门连接服务走廊，走廊连接厨房和洗衣间；洗衣间连接后院，前后庭由外侧小径相连。"><figcaption>按已获工程说明整理，仅表示连通关系，不表示精确距离。</figcaption></figure><button type="button" data-floorplan-zoom>拿近查看平面图</button>';});
 if(theme!=='community')document.querySelectorAll('.site-footer').forEach(f=>{if(f.querySelector('.folio-actions'))return;const n=document.createElement('nav');n.className='folio-actions';n.setAttribute('aria-label','页尾查阅工具');n.innerHTML='<button type="button" data-scroll-start>回到页首</button>';f.prepend(n);});
 if(theme==='community')document.querySelectorAll('.site-footer').forEach(f=>{if(f.dataset.physical)return;f.dataset.physical='1';const text=f.innerHTML;f.innerHTML='<details class="publication-imprint"><summary>网站资料与联系信息</summary><div>'+text+'</div></details>';});
 document.querySelectorAll('.brand-wordmark h1').forEach(h=>{h.classList.add('ink-wordmark');h.dataset.printTitle=h.textContent;});
 if(theme==='journal')document.querySelectorAll('.ink-wordmark').forEach(h=>{h.classList.add('handwritten-title');const a=h.querySelector('a');if(a)a.textContent='露西的照片与日记';});
 document.querySelectorAll('img[data-source-photo]').forEach(im=>{im.classList.add('old-snapshot');const plane=im.closest('.photo-image-wrap,.print-mount,.held-photo,.photo-comparison,.enlarged-crop');if(plane){plane.classList.add('snapshot-plane');plane.style.setProperty('--photo-scars',Material.scratches(im.dataset.sourcePhoto));}if(im.dataset.snapshotWatched)return;im.dataset.snapshotWatched='1';im.addEventListener('error',()=>{im.classList.add('snapshot-unavailable');const notice=document.createElement('p');notice.className='fine';notice.textContent='这张影像暂未载入，可重试；相关观察仍须核对原始材料。';im.after(notice);},{once:true});});
 document.querySelectorAll('.brand-wordmark h1,.cover-type h1').forEach(h=>{if(h.querySelector('.ink-registration'))return;const title=h.querySelector('a')?.textContent||h.textContent;const ghost=document.createElement('span');ghost.className='ink-registration';ghost.setAttribute('aria-hidden','true');ghost.textContent=title;h.append(ghost);});
 const now=key(),saved=memory[now]||0;cancelAnimationFrame(restoreFrame);restoreFrame=requestAnimationFrame(()=>{if(theme==='community'){const m=document.querySelector('.site-layout');if(m)m.scrollTop=saved;}lastKey=now;document.body.dataset.surfaceReady='1';});
 const main=document.getElementById('main');if(now!==lastKey&&document.body.dataset.motion!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&main){main.classList.add('paper-arriving');clearTimeout(turnTimer);turnTimer=setTimeout(()=>main.classList.remove('paper-arriving'),220);}
}

let materialsReady=false,oakReady=false;
function setupMaterials(){
 if(materialsReady)return;materialsReady=true;
 const recipe={press:'press',estate:'book',museum:'case',journal:'journal',workshop:'work',property:'case',timeline:'timeline',graph:'case',board:'book'}[theme]||'book';
 const env={museum:'linen',journal:'linen',board:'cork',graph:'leather',timeline:'linen'}[theme]||'wood';
 const vars={'--ink-outline':Material.tones.ink,'--ink-outline-soft':Material.tones.inkSoft,'--wood-light':Material.wood.light,'--wood-main':Material.wood.main,'--wood-dark':Material.wood.dark,'--wood-edge-light':Material.wood.light+'70','--wood-edge-dark':Material.wood.dark+'70','--paper-base':Material.recipes[recipe].paper,'--paper-shade':Material.recipes[recipe].shade,'--stationery':Material.icon('prop-'+({press:'stamp',estate:'key',museum:'compass',journal:'leaf',workshop:'hammer',property:'seal'}[theme]||'glasses')),'--surface-core':Material.get('paper',{recipe,seed:theme+'-core'}),'--environment':Material.get(env,{seed:theme+'-environment'}),'--cover-material':Material.get(theme==='museum'||theme==='journal'?'linen':'leather',{seed:theme+'-binding'}),'--paper-note':Material.get('paper-note',{recipe:'case',seed:'notes'}),'--paper-photo':Material.get('paper-note',{recipe:'album',seed:'photos'}),'--paper-empty':Material.get('paper-empty',{recipe:['graph','timeline','board'].includes(theme)?'case':recipe,seed:theme+'-empty'}),'--empty-fibers':Material.get('empty-fibres',{recipe:'case',seed:theme+'-empty-fibers'}),'--empty-age':Material.get('empty-age',{recipe:'case',seed:theme+'-empty-age'}),'--print-grain':Material.get('grain'),'--print-vignette':Material.get('vignette'),'--print-ink':Material.get('ink'),'--puzzle-wood':Material.get('wood',{seed:'puzzle-wood'}),'--pin-image':Material.icon('brass-pin'),'--thread-image':Material.icon('thread'),'--tape-image':Material.icon('tape'),'--clip-image':Material.icon('paperclip'),'--corner-image':Material.icon('photo-corner')};
 Object.entries(vars).forEach(([k,v])=>document.body.style.setProperty(k,v));
 document.body.dataset.paperRecipe=recipe;

}

let boardObserver=null,boardFrame=0,boardWall=null;
function queueBoardThreads(){
 const wall=root.querySelector('.bn-wall');
 if(wall!==boardWall){boardObserver?.disconnect();boardWall=wall;if(wall&&typeof ResizeObserver==='function'){boardObserver=new ResizeObserver(drawBoardThreads);boardObserver.observe(wall);wall.querySelectorAll('.bn-zone').forEach(n=>boardObserver.observe(n));}}
 if(wall)drawBoardThreads();
}
function drawBoardThreads(){
 cancelAnimationFrame(boardFrame);boardFrame=requestAnimationFrame(()=>{
  const wall=boardWall;if(!wall?.isConnected)return;const bounds=wall.getBoundingClientRect(),width=wall.clientWidth,height=wall.clientHeight;if(!width||!height)return;
  const pts=[...wall.querySelectorAll('.bn-zone h2')].map(n=>{const q=n.getBoundingClientRect();return {x:q.left-bounds.left+12,y:Math.max(4,q.top-bounds.top-7)};});let d='';
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(Math.abs(a.y-b.y)<15)d+='M'+a.x+' '+a.y+'Q'+((a.x+b.x)/2)+' '+(a.y+5)+' '+b.x+' '+b.y+' ';else d+='M'+a.x+' '+a.y+'H'+(width-3)+'V'+(b.y-10)+'H3V'+b.y+'H'+b.x+' ';}
  let layer=wall.querySelector('.board-threads');if(!layer){layer=document.createElement('div');layer.className='board-threads';layer.setAttribute('aria-hidden','true');wall.prepend(layer);}
  const key=width+'|'+height+'|'+d;if(layer.dataset.drawKey===key)return;layer.dataset.drawKey=key;layer.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" preserveAspectRatio="none"><path d="'+d+'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#713c2e" stroke-width="2.1"/><path d="'+d+'" fill="none" stroke="#b5845b" stroke-width=".65" stroke-dasharray="3 2"/></svg>';
 });
}
let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mount();});}).observe(root,{childList:true,subtree:false});mount();
function persistCompare(){GH.put('note','physical:compare',{text:JSON.stringify(comparison)});}
function photoHTML(p){return '<div class="held-photo '+(p.crop?'held-crop':'')+'"><img src="'+Engrave.source(p.image)+'" '+(Engrave.isSnapshot(p.image)?'data-source-photo="'+p.image+'"':'')+' alt="'+esc(p.caption)+'"></div>';}
function viewer(p){
 const d=document.getElementById('modal');focusBack=document.activeElement;flip=false;d.classList.add('physical-viewer');
 d.innerHTML='<div class="modal-top"><button type="button" data-physical-close>放回原处 ×</button></div><section class="object-inspector"><p class="eyebrow">里德的对照台 / 原始来源保持不变</p><h2>'+esc(p.caption)+'</h2><div class="held-object" data-held-object>'+photoHTML(p)+'<div class="photo-reverse" hidden><p class="eyebrow">照片背面 / 调查者的来源标签</p><h3>'+esc(p.caption)+'</h3><p>这张标签是为整理材料加上的，不是原照片的手写内容。</p><p>'+esc(p.source)+'</p><p>'+(p.crop?'这里只保留网站发布的裁切版本。':'按当前页面提供的画面查阅。')+'</p></div></div><nav class="object-actions"><button data-flip-object>翻到背面</button><button data-compare-object>放入对照台</button><button data-open-comparison>查看对照台（'+comparison.length+' / 2）</button></nav><p class="fine">翻看和对照不会自动取得证据，仍需核对原文与可证明范围。</p></section>';
 d.dataset.held=JSON.stringify(p);if(!d.open)d.showModal();d.scrollTop=0;d.querySelector('button').focus();markViewerPhotos(d);playPaper();
}
function compareView(){
 const d=document.getElementById('modal');d.classList.add('physical-viewer');d.innerHTML='<div class="modal-top"><button type="button" data-physical-close>放回原处 ×</button></div><section class="object-inspector"><p class="eyebrow">对照台 / 最多两件</p><h2>把画面放在一起看</h2><div class="physical-comparison">'+(comparison.length?comparison.map((p,i)=>'<article>'+photoHTML(p)+'<h3>'+esc(p.caption)+'</h3><p class="fine">'+esc(p.source)+'</p><button data-remove-compare="'+i+'">移出对照台</button></article>').join(''):'<p>先从照片旁的“拿起”入口放入需要比较的画面。</p>')+'</div><p class="fine">裁切照片仍显示裁切版本；对照台不解锁其他来源。</p></section>';if(!d.open)d.showModal();d.scrollTop=0;d.querySelector('button').focus();markViewerPhotos(d);
}
function markViewerPhotos(d){d.querySelectorAll('img[data-source-photo]').forEach(im=>{im.classList.add('old-snapshot');const plane=im.closest('.held-photo');if(plane){plane.classList.add('snapshot-plane');plane.style.setProperty('--photo-scars',Material.scratches(im.dataset.sourcePhoto));}});}
function playPaper(){try{if(!GHA.state().on)return;GHA.play('paper');}catch(_){} }
document.addEventListener('click',e=>{
 if(e.target.closest('.skip')){e.preventDefault();e.stopImmediatePropagation();const m=document.getElementById('main');m?.setAttribute('tabindex','-1');m?.focus({preventScroll:true});m?.scrollIntoView({block:'start',behavior:'auto'});return;}
 if(e.target.closest('[data-scroll-start]')){document.querySelector('.site-sheet,.desk-sheet')?.scrollIntoView({block:'start',behavior:'auto'});return;}
 if(e.target.closest('[data-act=reset-confirm]')){memory={};try{sessionStorage.removeItem('gh-flow-scroll');}catch(_){}}
 const fp=e.target.closest('[data-floorplan-zoom]');if(fp){const d=document.getElementById('modal');focusBack=fp;d.classList.add('physical-viewer');d.innerHTML='<div class="modal-top"><button type="button" data-physical-close>放回原处 ×</button></div><h2>庄园一层通路示意</h2><label class="map-scale">缩放 <input type="range" data-map-scale min="75" max="200" step="25" value="100" aria-label="平面图缩放"></label><div class="map-zoom-scroll" tabindex="0" aria-label="可横向和纵向移动的庄园平面图"><div class="floorplan-zoom-sheet"><img src="'+Engrave.get('floorplan')+'" alt="庄园一层通路示意，书房侧门通服务走廊，外侧小径连接前后庭。"></div></div><p>仅表示已知连通关系，不表示精确距离；施工范围仍须核对 W-318。</p>';d.showModal();d.querySelector('button').focus();return;}
 const pick=e.target.closest('[data-pick-photo]');if(pick){e.preventDefault();e.stopImmediatePropagation();viewer({image:pick.dataset.image,caption:pick.dataset.caption||'',crop:pick.dataset.crop==='true',source:(document.querySelector('.brand-wordmark h1>a,.desk-heading h1')?.textContent||'里德的调查簿').trim()+' · '+(document.querySelector('.article-heading h2')?.textContent||pick.dataset.caption||'照片').trim(),sourceUrl:location.pathname.split('/').pop()+location.hash});return;}
 if(e.target.closest('[data-physical-close]')){const d=document.getElementById('modal');d.close();d.classList.remove('physical-viewer');focusBack?.focus();return;}
 if(e.target.closest('[data-flip-object]')){const d=document.getElementById('modal'),o=d.querySelector('[data-held-object]');flip=!flip;o.classList.toggle('show-reverse',flip);o.querySelector('.photo-reverse').hidden=!flip;o.querySelector('.held-photo').hidden=flip;e.target.closest('button').textContent=flip?'翻回正面':'翻到背面';playPaper();return;}
 if(e.target.closest('[data-compare-object]')){const d=document.getElementById('modal'),p=JSON.parse(d.dataset.held||'null');if(p&&!comparison.some(x=>x.image===p.image&&x.crop===p.crop)){comparison.push(p);comparison=comparison.slice(-2);persistCompare();}compareView();return;}
 if(e.target.closest('[data-open-comparison]')){compareView();return;}
 const rm=e.target.closest('[data-remove-compare]');if(rm){comparison.splice(+rm.dataset.removeCompare,1);persistCompare();compareView();return;}
},true);
document.addEventListener('input',e=>{if(e.target.matches('[data-map-scale]'))document.querySelector('.floorplan-zoom-sheet').style.width=e.target.value+'%';});
document.addEventListener('close',e=>{if(e.target.id==='modal')e.target.classList.remove('physical-viewer');},true);
document.addEventListener('click',e=>{if(e.target.closest('a[href]'))remember();},true);
window.addEventListener('gh-sync',()=>{comparison=readComparison();});
window.addEventListener('hashchange',()=>{document.getElementById('modal')?.classList.remove('physical-viewer');});
})();
