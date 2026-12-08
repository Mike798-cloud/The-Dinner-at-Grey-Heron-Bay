/* Voluntary support and the author's letter. Payment never changes case progress. */
(()=>{'use strict';
const base=new URL('.',document.currentScript.src),asset=name=>new URL('assets/support/'+name,base).href;
const keys={seen:'ghd.support.auto.v1',paid:'ghd.support.mark.v1'},memory={};
let timer=0,origin=null,scrollLock='',opened=false,noticeTimer=0;
const text=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function flag(kind){
 if(memory[kind])return true;
 for(const name of ['localStorage','sessionStorage'])try{if(window[name].getItem(keys[kind])==='1')return true;}catch(_){}
 try{if(document.cookie.split(';').some(v=>v.trim()===keys[kind]+'=1'))return true;}catch(_){}
 return window.GH?.state().setting['support-'+kind]===true;
}
function mark(kind){
 memory[kind]=true;
 for(const name of ['localStorage','sessionStorage'])try{window[name].setItem(keys[kind],'1');}catch(_){}
 try{document.cookie=keys[kind]+'=1;max-age=31536000;path='+base.pathname+';SameSite=Lax';}catch(_){}
 try{GH.put('setting','support-'+kind,true);}catch(_){}
}
function notice(message){
 let n=document.getElementById('gh-support-note');if(!n){n=document.createElement('div');n.id='gh-support-note';n.setAttribute('role','status');document.body.append(n);}
 n.textContent=message;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{n.hidden=true;},4800);
}
function refreshButtons(){document.querySelectorAll('[data-support-open]').forEach(b=>{b.textContent=flag('paid')?'支持记录 · 谢谢你':'支持作者 1 元';});}
function hide(){const d=document.getElementById('gh-support');if(d?.open)d.close();}
function ensure(){
 let d=document.getElementById('gh-support');if(d)return d;
 d=document.createElement('dialog');d.id='gh-support';d.className='gh-support';d.setAttribute('aria-labelledby','gh-support-title');d.setAttribute('aria-describedby','gh-support-description');
 d.innerHTML=`<div class="gh-letter-top"><span>作者来信 / abc studio</span><button type="button" data-support-close aria-label="关闭支持窗口">×</button></div>
 <div class="gh-letter-heading"><div class="gh-postmark" aria-hidden="true">灰鹭湾<br><small>GH / 041016</small></div><p class="gh-letter-kicker">给正在翻阅这些材料的你</p><h2 id="gh-support-title">调查途中，借一小会儿</h2><p id="gh-support-description">自愿支持 1 元，关掉这里就能继续完整游玩。</p></div>
 <div class="gh-support-body"><div class="gh-support-copy"><p>你好，我是 abc，《灰鹭湾的晚餐》的作者。谢谢你跟着露西的来信，一路翻到了这里。</p><p>做这部作品时，我花了不少时间琢磨每个人会怎样回信、哪些话该写在纸上，也改过很多次照片和工单，希望你查资料的时候，会觉得这些人就住在海湾边。</p><p>如果你玩得还不错，愿意花一块钱支持一下，我会很开心；手边不方便也没关系，先把这顿晚餐的事查清吧 <span class="gh-emote">( ´ ▽ ｀ )ﾉ</span></p><p class="gh-support-record" hidden>你已在本机标记过支持，谢谢你愿意留下这一块钱。</p></div>
 <figure class="gh-code"><img src="${asset('paycode.png')}" alt="abc工作室，1元支持收款码" width="940" height="1128"><figcaption>扫码或保存后，在付款应用中识别</figcaption><a href="${asset('paycode.png')}" download="abc工作室_1元支持.png">打开／保存收款码</a><p class="gh-image-error" hidden>收款码未能载入，请点上面的链接重试。</p></figure></div>
 <footer class="gh-support-actions"><button type="button" data-support-done>我已支持</button><button type="button" data-support-close>先继续调查</button><small>支持标记只保存在本机，页面不会核验付款结果。</small></footer>`;
 document.body.append(d);
 d.querySelectorAll('[data-support-close]').forEach(b=>b.addEventListener('click',hide));
 d.querySelector('[data-support-done]').addEventListener('click',()=>{mark('paid');refreshButtons();hide();notice('谢谢你愿意支持这部作品，祝你接下来查得顺利 ( ´ ▽ ｀ )ﾉ');});
 d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide();});
 d.addEventListener('close',()=>{if(!opened)return;opened=false;document.body.style.overflow=scrollLock;if(origin?.isConnected)origin.focus({preventScroll:true});});
 const im=d.querySelector('img');im.addEventListener('error',()=>{d.querySelector('.gh-image-error').hidden=false;});
 return d;
}
function show(){
 if(document.querySelector('dialog[open]')||document.hidden)return false;
 const d=ensure();origin=document.activeElement;d.querySelector('.gh-support-record').hidden=!flag('paid');
 d.showModal();opened=true;scrollLock=document.body.style.overflow;document.body.style.overflow='hidden';d.scrollTop=0;d.querySelector('[data-support-close]').focus({preventScroll:true});
 mark('seen');clearTimeout(timer);return true;
}
function eligible(){
 const file=location.pathname.split('/').pop(),route=location.hash.split('/')[1]||'home';
 return !document.hidden&&file==='desk.html'&&['home','mail','questions','notebook'].includes(route)&&GH.E('E02')&&!flag('seen')&&!flag('paid');
}
function schedule(){clearTimeout(timer);if(!eligible())return;timer=setTimeout(()=>{if(!eligible())return;if(document.activeElement?.matches('input,textarea,select,[contenteditable=true]')||!show())schedule();},4800);}
function thanks(){
 const r=GH.state().ending.latest;if(!r)return '<article class="gh-afterword"><h2>作者的信还夹在卷宗最后</h2><p>先完成这次报告，读过结局后再来吧。</p><a href="#/report">回到报告草稿</a></article>';
 return `<article class="gh-afterword"><header class="gh-afterword-head"><p class="gh-letter-kicker">卷宗附页 / 写在故事之后</p><div class="gh-envelope" aria-hidden="true"><i></i><span>致　来访的侦探</span></div><h1 tabindex="-1" data-afterword-title>谢谢你在灰鹭湾停留</h1><p>《灰鹭湾的晚餐》 · abc studio</p></header>
 <figure class="gh-last-photo"><img src="./assets/harbour.webp" alt="灰鹭湾的码头与停泊的船"><figcaption>十一月的海湾 / 这次先读到这里</figcaption></figure>
 <div class="gh-afterword-copy"><p>你好，又是我，abc。写这封信时，不用再借里德的名字了，谢谢你把这次调查做到了最后。</p><p>从露西寄来的第一封信，到你刚才交付的报告，中间有不少需要来回翻看的地方。也许你在一张照片前停了很久，也许某封回信让你改了主意，又回去核对了一次。能有人这样认真读我写的故事，是做完这部作品之后最让我期待的事。</p><p>海湾里的人和事都是虚构的，不过，希望你查到最后时，对他们有了自己的看法。至于那些没有急着下判断的地方，也谢谢你愿意多留一点耐心。</p><p>如果还想再逛逛，露西的日记、协会的旧船和湾边的闲聊都留在原处，报告也可以继续修改；累了就先合上卷宗，离开前也可以导出一份存档，回来时再接着查。</p></div>
 <section class="gh-creator"><div><h2>以后也来坐坐吧</h2><p>我平时还会做一些网页解谜和小故事，新作品和制作中的碎碎念会放在小红书。想聊聊这次查到了什么，或是在哪儿卡住了，都欢迎来找我。</p><p>小红书号：<span class="gh-creator-id">9415441338</span>　<button type="button" data-copy-creator>复制号码</button></p><p>分享游玩感受时，麻烦替后来的侦探留住凶手和关键线索，先谢谢啦 <span class="gh-emote">( ´ ▽ ｀ )ﾉ</span></p></div><figure class="gh-code gh-creator-code"><img src="./assets/support/abc-studio.jpg" alt="abc studio 小红书主页二维码，小红书号9415441338" loading="lazy"><figcaption>abc studio / 小红书</figcaption><a href="./assets/support/abc-studio.jpg" download="abc-studio_小红书.jpg">打开／保存主页码</a></figure></section>
 <div class="gh-signoff"><p>今天辛苦了，合上这些材料以后，也记得让眼睛休息一会儿。</p><p>下个故事见，祝你最近过得顺心。</p><span>abc</span></div>
 <nav class="gh-afterword-actions" aria-label="游玩之后"><a href="#/ending">回看结局与评分</a><a href="#/report">回到报告，继续核查</a><button type="button" data-support-open>支持作者 1 元</button><button type="button" data-act="export">导出调查存档</button><a href="index.html">合上卷宗，回到封面</a></nav></article>`;
}
function afterRender(){
 const footer=document.querySelector('.case-footer,.site-footer');
 if(footer&&!footer.querySelector('[data-support-open]')){const p=document.createElement('p');p.className='gh-author-link';p.innerHTML='<span>作品之外 / abc studio</span> <button type="button" data-support-open>支持作者 1 元</button>';if(GH.state().ending.latest)p.innerHTML+=' <a href="desk.html#/thanks">读作者的信</a>';footer.append(p);}
 refreshButtons();schedule();
}
// The separate native dialog traps focus and supports Escape without touching the game dialog.
 document.addEventListener('click',e=>{if(e.target.closest('[data-support-open]')){show();return;}if(e.target.closest('[data-copy-creator]')){if(navigator.clipboard)navigator.clipboard.writeText('9415441338').then(()=>notice('小红书号已复制，来找我聊聊吧。')).catch(()=>notice('可以选中号码手动复制：9415441338'));else notice('可以选中号码手动复制：9415441338');}});
 window.addEventListener('hashchange',hide);window.addEventListener('pagehide',hide);document.addEventListener('visibilitychange',schedule);window.addEventListener('storage',schedule);
 window.GH_SUPPORT={thanks,afterRender};
})();
