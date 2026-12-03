(()=>{'use strict';
const targets={P02:[15,-10,-20,25],P04:[10,-20,30,-10,20]},defaults={P01:{order:[1,3,0,2]},P02:{offset:[30,-20,-25,35]},P03:{turns:[1,3,2,1]},P04:{shift:[30,-20,40,-30,20]},P05:{order:[7,4,9,6,8,5]},P06:{pairs:['','',''],difference:'',knowledge:''}};
const hints={P01:['看泊位边缘的缺口，颜色没有作用。','圆弧船尾对应第一个泊位，斜切对应第二个。','从左到右排成：圆弧、斜切、方槽、双齿。'],P02:['对齐柱A、柱B与墙角C三个测绘基准，先选一层再移动。','图层比例相同，无须缩放。脚手架层与门锁层的三个标记应分别重合。','脚手架层调至水平15、垂直-10；门锁层调至水平-20、垂直25，再检查侧门是否落在斜线范围中。'],P03:['外框的实心圆应在左上，三角在右上。','四片各负责一段字母，先把标记转到相同方向。','四片都转到0°，读出TIDELARK。'],P04:['木纹穿过五条木片，两条连续的分叉都要接上。','观察两端的榫头与接缝，不能只对齐中间一条线。','五条横木位置依次为10、-20、30、-10、20，外框与两道木纹会同时接合。'],P05:['底片编号代表先后，不代表几点几分。','先把04与05放在最前，09放在最后。','按04、05、06、07、08、09排列，也可直接查看07原图。'],P06:['页次改过，标题也换了。先找服务范围、款项、交接三组条款。','原报价的费用页对应扫描页丙，基本代理费并未改变；再看新列的款项去了哪里。','依次对应扫描页乙、丙、甲；新增款项交关联公司，知情依据是收到异议后的回信。']};
const labels=['圆弧','双齿','斜切','方槽'];
const b=(text,act,extra='')=>`<button type="button" data-act="${act}" ${extra}>${text}</button>`;
const svg=(inner,cls='')=>`<svg class="puzzle-svg ${cls}" viewBox="0 0 640 300" role="img" aria-label="图形与对齐标记，操作按钮在图下">${inner}</svg>`;
function get(id){return GH.state().puzzle[id]||JSON.parse(JSON.stringify(defaults[id]));}
function help(id){const n=GH.state().hint[id]||0;return `<div class="puzzle-help">${b('操作帮助 '+(Math.min(n,3))+'/3','hint',`data-id="${id}"`)} ${b('重置','puzzle-reset',`data-id="${id}"`)}${n?'<p role="status">'+hints[id][Math.min(n,3)-1]+'</p>':''}</div>`;}
function render(id){let p=get(id),body='',s=GH.state();
if(id==='P01'){
 body='<p>把四艘船移到形状相合的泊位。选择船，再向左或向右调换；泊位边缘与船尾的形状可以直接比较。</p>'+svg(
  '<defs>'+
  '<pattern id="p01board" patternUnits="userSpaceOnUse" width="180" height="180"><image href="assets/tex_wood.webp" width="180" height="180"/></pattern>'+
  '<pattern id="p01boat" patternUnits="userSpaceOnUse" width="120" height="120"><image href="assets/tex_wood.webp" width="120" height="120"/></pattern>'+
  '</defs>'+
  '<rect x="0" y="0" width="640" height="300" fill="url(#p01board)"/>'+
  '<rect x="0" y="0" width="640" height="300" fill="#3a2c1c" opacity=".42"/>'+
  [0,2,3,1].map((v,i)=>{let x=15+i*155;return `<path d="M${x} 28h138v75h-138z" fill="#e7dabe" stroke="#8a7654" stroke-width="1.4"/><text x="${x+69}" y="54" text-anchor="middle" font-size="15">泊位${i+1}</text><path d="M${x+12} 72 ${v===0?'q55 -35 112 0':v===1?'h28v-20h28v20h28v-20h28':v===2?'l112 -20':'h32v-22h48v22h32'}" fill="none" stroke="#57452f" stroke-width="3.4"/>`}).join('')+
  p.order.map((v,i)=>`<g transform="translate(${25+i*155},145)"><path d="M0 25Q55 -15 110 25L100 95H10Z" fill="url(#p01boat)" stroke="#5f4a2e" stroke-width="1.5"/><path d="M15 75 ${v===0?'q40 -30 80 0':v===1?'h20v-15h20v15h20v-15h20':v===2?'l80 -20':'h20v-18h40v18h20'}" fill="none" stroke="#3f301d" stroke-width="3.2"/><text x="55" y="124" text-anchor="middle" font-size="15">${labels[v]}</text></g>`).join(''));
 body+='<div class="piece-controls">'+p.order.map((v,i)=>`<div><b>${i+1} · ${labels[v]}</b>${b('←','move',`data-id="${id}" data-i="${i}" data-dir="-1" aria-label="${labels[v]}向左" ${i===0?'disabled':''}`)}${b('→','move',`data-id="${id}" data-i="${i}" data-dir="1" aria-label="${labels[v]}向右" ${i===3?'disabled':''}`)}</div>`).join('')+'</div>'+b('核对泊位','check',`data-id="${id}"`);
}
if(id==='P02'){
 const markSym='<path d="M80 45h16v16H80zM492 42h16v16h-16zM100 240h16v16h-16z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M88 40v26m-13 -13h26M500 37v26m-13 -13h26M108 235v26m-13 -13h26" stroke="currentColor"/>';
 const marks=markSym+'<text x="65" y="30">柱 A</text><text x="475" y="25">柱 B</text><text x="50" y="280">墙角 C</text>';
 body='<p>三张附图的柱位与墙角应重合。滑动透明层，直到三处基准相合，再看斜线与门洞的关系。</p>'+svg(
  '<defs>'+
  '<pattern id="p02bp" patternUnits="userSpaceOnUse" width="300" height="300"><image href="assets/tex_blueprint.webp" width="300" height="300"/></pattern>'+
  '<pattern id="p02trace" patternUnits="userSpaceOnUse" width="140" height="140"><image href="assets/tex_tracing.webp" width="140" height="140"/></pattern>'+
  '</defs>'+
  '<rect x="0" y="0" width="640" height="300" fill="url(#p02bp)"/>'+
  '<g fill="#dfe6e8">'+marks+'</g>'+
  '<path d="M150 70h220v75m0 45v40H150zM370 190h180v40H370M370 145h180v-75H370" fill="none" stroke="#d7dee0" stroke-width="6" opacity=".85"/><text x="210" y="130" fill="#eef3f4">书房</text><text x="420" y="218" fill="#eef3f4">服务走廊</text><text x="420" y="100" fill="#eef3f4">洗衣间</text>'+
  `<g transform="translate(${p.offset[0]-15},${p.offset[1]+10})" opacity=".78"><g fill="#c46a4a">${markSym}</g><path d="M560 70h45v170h-45z" fill="url(#p02trace)" stroke="#b06a48" stroke-width="1.5"/><text x="550" y="275" text-anchor="middle" fill="#7a4a36">室外脚手架</text></g>`+
  `<g transform="translate(${p.offset[2]+20},${p.offset[3]-25})" opacity=".8"><g fill="#3fa5b5">${markSym}</g><path d="M370 145v45q45 0 45 -45z" fill="url(#p02trace)" stroke="#2f8fa0" stroke-width="2"/><text x="410" y="168" fill="#1f6f80">侧门</text></g>`);
 body+='<div class="layer-controls">'+['脚手架层','门锁层'].map((v,i)=>`<fieldset><legend>${v}</legend>${[0,1].map((a)=>`<label>${a?'垂直':'水平'}偏移 <output>${p.offset[i*2+a]}</output><input type="range" min="-60" max="60" step="5" value="${p.offset[i*2+a]}" data-puzzle="${id}" data-slot="${i*2+a}" aria-label="${v}${a?'垂直':'水平'}偏移"></label>`).join('')}</fieldset>`).join('')+'</div><label>对齐后仍可通行的是<select id="door-answer"><option value="">请选择</option><option value="outside" '+(p.doorAnswer==='outside'?'selected':'')+'>室外东侧通道</option><option value="side" '+(p.doorAnswer==='side'||p.solved?'selected':'')+'>书房侧门至服务走廊</option><option value="none" '+(p.doorAnswer==='none'?'selected':'')+'>两处都封闭</option></select></label>'+b('核对范围','check',`data-id="${id}"`);
}
if(id==='P03'){
 body='<p>每片只有字样的一部分。按四角的圆、三角、方框、十字旋转透明片，让断笔接合；片子叠在一起才看得清船名。</p>'+svg(
  '<defs>'+
  '<pattern id="p03box" patternUnits="userSpaceOnUse" width="200" height="200"><image href="assets/tex_paper.webp" width="200" height="200"/></pattern>'+
  '<pattern id="p03film" patternUnits="userSpaceOnUse" width="150" height="150"><image href="assets/tex_tracing.webp" width="150" height="150"/></pattern>'+
  '</defs>'+
  '<rect x="0" y="0" width="640" height="300" fill="url(#p03box)"/>'+
  '<rect x="55" y="40" width="530" height="210" fill="#f3ead8" stroke="#a99a7c" stroke-width="1.4"/>'+
  p.turns.map((r,i)=>`<defs><clipPath id="strip-${i}">${Array.from({length:30},(_,n)=>`<rect x="75" y="${78+n*4+i}" width="500" height="1.2"/>`).join('')}</clipPath></defs><g transform="rotate(${r*90},320,150)" opacity=".9"><circle cx="70" cy="55" r="6" fill="#5e5240"/><path d="M565 48l8 14h-16z" fill="#5e5240"/><rect x="563" y="228" width="12" height="12" fill="none" stroke="#5e5240"/><path d="M65 234h15m-7 -7v14" stroke="#5e5240"/><rect x="72" y="60" width="496" height="170" fill="url(#p03film)" opacity=".55"/><g clip-path="url(#strip-${i})"><text x="92" y="170" class="letter-fragment" font-family="Georgia" textLength="455" lengthAdjust="spacingAndGlyphs">TIDELARK</text></g></g>`).join(''));
 body+='<div class="piece-controls">'+p.turns.map((r,i)=>b(`透明片${i+1} · ${r*90}° ↻`,'rotate',`data-id="${id}" data-i="${i}"`)).join('')+'</div>'+b('叠合查看','check',`data-id="${id}"`);
}
if(id==='P04'){
 body='<p>让两道木纹跨过接缝连续，边缘榫头也应落入固定外框。此模型展示同类书桌的结构，不能代替现场检查。</p>'+svg(
  '<defs>'+
  '<pattern id="p04frame" patternUnits="userSpaceOnUse" width="150" height="150"><image href="assets/tex_wood.webp" width="150" height="150"/></pattern>'+
  '<pattern id="p04plank" patternUnits="userSpaceOnUse" width="180" height="120"><image href="assets/tex_wood.webp" width="180" height="120"/></pattern>'+
  '</defs>'+
  '<rect x="0" y="0" width="640" height="300" fill="url(#p04frame)"/>'+
  '<rect x="78" y="20" width="446" height="244" fill="#4a3826" opacity=".34"/>'+
  '<rect x="98" y="23" width="404" height="239" fill="none" stroke="#6b5638" stroke-width="3"/><path d="M80 25H98M80 262H98M502 25H520M502 262H520" stroke="#6b5638" stroke-width="2.4"/>'+
  p.shift.map((x,i)=>`<g transform="translate(${x-targets.P04[i]},${i*47})"><path d="M100 25h400v47h-400z" fill="url(#p04plank)" stroke="#6c573f" stroke-width="1.3"/><path d="M${185+i*12} 25l12 47M${430-i*18} 25l-18 47" stroke="#5a4630" stroke-width="2.6"/><path d="M100 38h-12v15h12M500 38h12v15h12" fill="none" stroke="#6c573f"/><path d="M110 59Q200 52 270 60T490 59" fill="none" stroke="#8a7048" stroke-width="2"/><text x="125" y="52" font-size="15">${i+1}</text></g>`).join(''));
 body+='<div class="wood-controls">'+p.shift.map((v,i)=>`<label>木片${i+1}<input type="range" min="-60" max="60" step="10" value="${v}" data-puzzle="${id}" data-slot="${i}" aria-label="木片${i+1}位移"><output>${v}</output></label>`).join('')+'</div>'+(p.solved?'<div class="released-plate"><span>后沿卡榫已释放</span><i></i><p>夹板能够向后抽出，供检查抽屉下方。</p></div>':'')+b('核对结构','check',`data-id="${id}"`);
}
if(id==='P05'){
 const photos={4:'manor',5:'garden',6:'dining',7:'study',8:'front_hall',9:'bedroom'};
 body='<p>依底片边缘编号恢复接触印样。它们在10月9日拍摄，编号不是时间；原图也可直接查阅。</p><div class="contact-sheet">'+p.order.map((v,i)=>`<div><img src="assets/${photos[v]}.webp" alt="第${v}号样片"><b>FRAME ${String(v).padStart(2,'0')}</b>${b('←','move',`data-id="${id}" data-i="${i}" data-dir="-1" aria-label="${v}号向前" ${i===0?'disabled':''}`)}${b('→','move',`data-id="${id}" data-i="${i}" data-dir="1" aria-label="${v}号向后" ${i===5?'disabled':''}`)}</div>`).join('')+'</div>'+b('核对顺序','check',`data-id="${id}"`)+' '+b('直接查看07原图','photo-compare');
}
if(id==='P06'){
 const original=[['项目范围','代理范围限物业介绍与带看；独立估价另行安排。访问需双方约定，委托至交接完成。'],['费用','基本代理费按成交金额的3%支付给柯林斯事务处。垫付费用须附收据；新增项目及收款方须双方书面确认。'],['交接','按设备清单交接。钥匙逐把试锁，原件当面签收，争议项目另列待办。']];
 const revised=[['A3','甲','设备与钥匙','交接以设备清单为准。钥匙逐把核对门位；文件原件给回执，未完成项列入待办。'],['A1','乙','代理安排','负责介绍物业及安排带看。独立估价由购买方另约，现场访问双方确认时间，服务至交接完成。'],['B2','丙','服务与款项','基本代理费为成交金额的3%，交柯林斯事务处。垫付项目附收据。另列协调费8,400英镑，由北岸咨询公司收取，确认函另附。']];
 body='<p>原报价与修订件分别留存。修订时重新排过页，先按条款内容把三张扫描页放到对应位置，再核对款项与往来函。</p><div class="revision-pages">'+revised.map(v=>'<section class="document revision-leaf"><small>修订扫描页 '+v[1]+'</small><h4>'+v[2]+'</h4><p>'+v[3]+'</p></section>').join('')+'</div><div class="doc-pairs">'+original.map((v,i)=>`<div class="document"><small>原报价页 ${i+1}</small><h4>${v[0]}</h4><p>${v[1]}</p><label>对应公司页<select data-pair="${i}"><option value="">请选择</option>${revised.map(v=>`<option value="${v[0]}" ${p.pairs[i]===v[0]?'selected':''}>扫描页${v[1]}／${v[2]}</option>`).join('')}</select></label></div>`).join('')+'</div><details class="document"><summary>往来与付款附件</summary><p>10月13日付款回执：预付款8,400英镑，收款方 North Shore Advisory／北岸咨询公司。</p><p>项目关联申报：丹尼尔·柯林斯持有北岸咨询公司权益。</p><p>10月14日亨利来函：新增款项未经同意，撤销、退款，并说明收款方关系。原件暂留庄园，十七日上午再核对。</p><p>同日丹尼尔回函：收到，十六日晚见面说明。</p></details><label>实质变化<select data-field="difference"><option value="">请选择</option><option value="personal" '+(p.difference==='personal'?'selected':'')+'>新增向丹尼尔关联公司支付的费用</option><option value="font" '+(p.difference==='font'?'selected':'')+'>原有基本代理费从3%上调</option><option value="deadline" '+(p.difference==='deadline'?'selected':'')+'>代理期限由交接结束改为固定日期</option></select></label><label>能说明丹尼尔知情的材料<select data-field="knowledge"><option value="">请选择</option><option value="reply" '+(p.knowledge==='reply'?'selected':'')+'>10月14日收到异议后的回信</option><option value="different" '+(p.knowledge==='different'?'selected':'')+'>修订件重新排列了页次</option><option value="date" '+(p.knowledge==='date'?'selected':'')+'>买方付款回执的开立日期</option></select></label>'+b('完成版本核对','check',`data-id="${id}"`);
}

const rewards={P01:'泊位恢复了，目录指向南岸船棚。可继续阅读“那条船还在”。',P02:'附图核对完成：室外脚手架范围与室内侧门分属两处。',P03:'船名：TIDELARK，中文叫“潮汐云雀”。',P04:'两道木纹与榫头相合，底层夹板的释放位置在后沿。相关结构问题可在修复组来信中继续询问。',P05:'顺序恢复。07号原图右侧的门在官网宣传图中被裁去，照片本身不说明当晚门是否可用。',P06:'文件与回函能够共同说明额外收费遭到异议，丹尼尔知情。它们仍需与当晚行为材料相互印证。'};
return `<section class="puzzle" data-pid="${id}"><div class="section-label">${({P01:'船棚展牌',P02:'W-318 范围附图',P03:'船名透明片',P04:'写字桌修复台',P05:'10月9日接触印样',P06:'AH-04 文件核对'})[id]}</div>${body}${['P01','P02','P03','P04'].includes(id)?b('放大图形','diagram-zoom'):''}${p.solved?`<p class="success">${rewards[id]}</p>`:''}${help(id)}</section>`;
}
function action(act,id,i,dir){let p=get(id);if(act==='puzzle-reset'){const solved=p.solved;p=JSON.parse(JSON.stringify(defaults[id]));p.solved=solved;}if(act==='move'){let n=i+dir;if(n>=0&&n<p.order.length)[p.order[i],p.order[n]]=[p.order[n],p.order[i]];}if(act==='rotate')p.turns[i]=(p.turns[i]+1)%4;if(act==='hint'){GH.put('hint',id,Math.min(3,(GH.state().hint[id]||0)+1));return {refresh:true};}
if(act==='check'){let ok=false;if(id==='P01')ok=p.order.join()==='0,2,3,1';if(id==='P02')p.doorAnswer=document.querySelector('#door-answer')?.value||p.doorAnswer||'';if(id==='P02')ok=p.offset.every((v,i)=>v===targets.P02[i])&&document.querySelector('#door-answer')?.value==='side';if(id==='P03')ok=p.turns.every(v=>v===0);if(id==='P04')ok=p.shift.every((v,i)=>v===targets.P04[i]);if(id==='P05')ok=p.order.join()==='4,5,6,7,8,9';if(id==='P06')ok=p.pairs.join()==='A1,B2,A3'&&p.difference==='personal'&&p.knowledge==='reply';if(ok)p.solved=true;GH.put('puzzle',id,p);return {ok,refresh:true};}
GH.put('puzzle',id,p);return {refresh:true};}
window.GH_PUZZLES={render,get,action,change(id,slot,value){let p=get(id);if(id==='P02')p.offset[slot]=+value;if(id==='P04')p.shift[slot]=+value;GH.put('puzzle',id,p);},field(id,key,value){let p=get(id);if(key.startsWith('pair'))p.pairs[+key.slice(4)]=value;else p[key]=value;GH.put('puzzle',id,p);}};
})();
