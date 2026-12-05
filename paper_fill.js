/* Flowing CSS leaves. Observers manage visibility and dimensions, never raster strips. */
(()=>{'use strict';
const root=document.getElementById('app'),selector='.site-sheet,.desk-sheet';let scanFrame=0;const pending=new Set();
const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries){e.target.classList.toggle('is-material-visible',e.isIntersecting);e.target.dataset.paperVisible=e.isIntersecting?'1':'0';}},{rootMargin:'300px 0px'}):null;
function paint(el){if(!el.isConnected||['community','board'].includes(document.body.dataset.stage))return;const w=Math.round(el.clientWidth),h=Math.round(el.clientHeight),recipe=document.body.dataset.paperRecipe||'book',key=w+'|'+h+'|'+recipe;if(w<40||h<30||el.dataset.paperKey===key)return;el.dataset.paperKey=key;const serial=(el._paperSerial||0)+1;el._paperSerial=serial;requestAnimationFrame(()=>{if(!el.isConnected||serial!==el._paperSerial)return;let fill=el.querySelector(':scope > .rendered-paper-fill');if(!fill){fill=document.createElement('div');fill.className='rendered-paper-fill';fill.setAttribute('aria-hidden','true');el.prepend(fill);}fill.dataset.recipe=recipe;fill.style.setProperty('--leaf-height',h+'px');fill.style.setProperty('--leaf-width',w+'px');el.classList.add('has-material');});}
function queue(el){pending.add(el);if(scanFrame)return;scanFrame=requestAnimationFrame(()=>{scanFrame=0;for(const node of pending)paint(node);pending.clear();});}
const ro=typeof ResizeObserver==='function'?new ResizeObserver(entries=>entries.forEach(e=>queue(e.target))):null;
function scan(){ro?.disconnect();io?.disconnect();document.querySelectorAll(selector).forEach(el=>{queue(el);ro?.observe(el);if(io)io.observe(el);else el.classList.add('is-material-visible');});}
new MutationObserver(scan).observe(root,{childList:true});addEventListener('resize',scan,{passive:true});document.fonts?.ready.then(scan);scan();
})();
