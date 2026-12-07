/* Grey Heron Bay — local, append-only investigation record. */
(()=>{'use strict';
const prefix='ghd.1.', validTypes=new Set(['read','save','note','unlock','puzzle','hint','sent','mail','choice','draft','ending','setting','form','day']);
let memory=[],available=true,epoch=''; const seed=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
try{epoch=localStorage.getItem(prefix+'epoch')||seed();localStorage.setItem(prefix+'epoch',epoch);}catch(e){available=false;epoch=seed();}
if(!available){try{if(window.name.startsWith('GH_RECORD:')){const prior=JSON.parse(window.name.slice(10));if(Array.isArray(prior)&&prior.every(valid))memory=prior;}}catch(_){}}
function carry(){if(!available)try{window.name='GH_RECORD:'+JSON.stringify(memory);}catch(_){}}
function events(){if(!available)return memory;let a=[];try{for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(k&&k.startsWith(prefix+epoch+'.')){try{a.push(JSON.parse(localStorage.getItem(k)));}catch(e){}}}}catch(e){available=false;carry();window.dispatchEvent(new Event('gh-storage-failed'));return memory;}memory=a.filter(valid).sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));return memory.slice();}
function valid(e){return e&&validTypes.has(e.type)&&typeof e.key==='string'&&e.key.length<100&&typeof e.id==='string'&&Number.isFinite(e.time)&&e.value!==undefined&&!['__proto__','constructor','prototype'].includes(e.key)&&JSON.stringify(e.value).length<50000;}
function state(){let s={read:{},save:{},note:{},unlock:{},puzzle:{},hint:{},sent:{},mail:{},choice:{},draft:{},ending:{},setting:{},form:{},day:{}};for(const e of events()){s[e.type][e.key]=e.value;if(e.type==='note'&&e.key.startsWith('material:removed:')&&e.value?.text==='1'&&GH_DATA.evidence[e.key.slice(17)])delete s.save[e.key.slice(17)];}return s;}
function put(type,key,value){const before=events();if(!validTypes.has(type))throw Error('Unknown event');const e={id:seed(),time:Math.max(Date.now(),(before.at(-1)?.time||0)+1),type,key,value};if(!valid(e))throw Error('Invalid event');memory.push(e);try{if(available)localStorage.setItem(prefix+epoch+'.'+e.id,JSON.stringify(e));}catch(err){memory=before.concat(e);available=false;window.dispatchEvent(new Event('gh-storage-failed'));}carry();return e;}
function reset(){epoch=seed();memory=[];if(window.name.startsWith('GH_RECORD:'))window.name='';try{localStorage.setItem(prefix+'epoch',epoch);}catch(e){available=false;}window.dispatchEvent(new Event('gh-sync'));}
function exported(){return {game:'grey-heron-dinner',version:1,exportedAt:new Date().toISOString(),events:events()};}
function importSafe(e){
const v=e.value,k=e.key;
if(e.type==='save')return !!GH_DATA.evidence[k]&&v&&typeof v.source==='string'&&/^(manor|gazette|forum|ward|lucy|collins|society|desk)\.html#\/(article|letter|attachment)\/[a-z0-9-]+$/.test(v.source)&&Array.isArray(v.body)&&v.body.every(x=>typeof x==='string');
if(['unlock','read'].includes(e.type))return typeof v==='boolean';
if(['sent','mail','puzzle','ending','draft','form'].includes(e.type)){
 if(!v||typeof v!=='object'||Array.isArray(v)||JSON.stringify(v).includes('__proto__'))return false;
 if(e.type==='puzzle'){
 const spec={P01:['order',4,0,3],P02:['offset',4,-60,60],P03:['turns',4,0,3],P04:['shift',5,-60,60],P05:['order',6,4,9]};
 if(k==='P06')return Array.isArray(v.pairs)&&v.pairs.length===3&&v.pairs.every(x=>['','A1','B2','A3'].includes(x))&&typeof v.difference==='string'&&typeof v.knowledge==='string';
 const a=spec[k];return !!a&&Array.isArray(v[a[0]])&&v[a[0]].length===a[1]&&v[a[0]].every(x=>Number.isInteger(x)&&x>=a[2]&&x<=a[3]);
 }
 if(e.type==='draft')return k==='report'&&GH_STORY.questions.every(q=>v[q.id+'_refs']===undefined||Array.isArray(v[q.id+'_refs'])&&v[q.id+'_refs'].every(x=>!!GH_DATA.evidence[x]));
 if(e.type==='ending')return k==='latest'&&!!GH_STORY.endings[v.ending]&&Number.isFinite(v.total)&&Array.isArray(v.detail)&&v.detail.every(x=>x&&typeof x.title==='string'&&Array.isArray(x.missing)&&x.missing.every(id=>!!GH_DATA.evidence[id]));
 if(e.type==='sent')return GH_STORY.mails.some(m=>m.id===k)&&Array.isArray(v.refs)&&v.refs.every(x=>!!GH_DATA.evidence[x])&&typeof v.extra==='string';
 if(e.type==='mail')return GH_STORY.mails.some(m=>m.id===k)&&Number.isFinite(v.received);
 if(e.type==='form')return ['name','message','confirm'].every(x=>typeof v[x]==='string');
 return true;
 }
if(e.type==='note')return typeof v==='string'||v&&typeof v==='object'&&typeof v.text==='string'&&(!v.source||typeof v.source==='string'&&/^(manor|gazette|forum|ward|lucy|collins|society|desk)\.html#\/(article|letter|attachment)\/[a-z0-9-]+$/.test(v.source));
if(e.type==='setting'){if(k==='font')return [18,20,22,24].includes(v);if(['texture','motion','investigate','audio-on','audio-rain'].includes(k))return typeof v==='boolean';if(k==='audio-vol')return typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1;}return ['string','boolean'].includes(typeof v)||typeof v==='number'&&Number.isFinite(v);
}
function imported(raw){let obj=JSON.parse(raw);if(!obj||typeof obj!=='object'||Array.isArray(obj)||obj.game!=='grey-heron-dinner'||obj.version!==1||!Array.isArray(obj.events)||obj.events.length>12000||!obj.events.every(e=>valid(e)&&importSafe(e)))throw Error('这不是本作支持的完整存档，请保留原文件后重试。');reset();const now=Date.now();memory=obj.events.map((e,i)=>({...e,id:seed(),time:now+i}));for(const e of memory){try{if(available)localStorage.setItem(prefix+epoch+'.'+e.id,JSON.stringify(e));}catch(err){available=false;}}carry();window.dispatchEvent(new Event('gh-sync'));}
window.addEventListener('storage',e=>{if(e.key?.startsWith(prefix)){try{epoch=localStorage.getItem(prefix+'epoch')||epoch;}catch(_){}window.dispatchEvent(new Event('gh-sync'));}});
const E=id=>!!state().save[id], R=id=>!!state().read[id], M=id=>!!state().mail[id];
function ready(m){return (!m.needs||m.needs.every(x=>E(x)||x==='E09'&&E('E15')))&&(!m.reads||m.reads.some(R))&&(!m.after||m.after.every(M))&&(!m.puzzles||m.puzzles.every(x=>state().puzzle[x]?.solved));}
function receive(){const s=state();let n=0;for(const [id,v] of Object.entries(s.sent)){if(!s.mail[id]){put('mail',id,{received:Date.now(),day:state().day.current||1,mode:v.mode||'limited'});const m=GH_STORY.mails.find(x=>x.id===id);if(m?.grant)put('unlock',m.grant==='ward'?'auth:ward':m.grant,true);n++;}}return n;}
function grade(d){
 const s=state(),has=e=>!!s.save[e];let truth=0,reason=0;const detail=[];
 for(const q of GH_STORY.questions){const refs=d[q.id+'_refs']||[],ok=d[q.id]===q.correct;const groups=q.refs.map(e=>e==='E09'?['E09','E15']: [e]);let linked=groups.filter(g=>g.some(e=>refs.includes(e)&&has(e))).length;const additional={suspect:['E01','E02','E03','E04','E05','E06','E09','E11','E12','E13','E14','E15'],route:['E02','E06','E08'],sequence:['E04','E06','E07','E08','E15'],motive:['E05','E13','E14'],alibi:['E01','E04','E06'],contact:['E04','E06']}[q.id]||[];let extras=refs.filter(e=>!groups.some(g=>g.includes(e))&&!additional.includes(e)).length;let t=ok&&(q.id==='suspect'||linked>0)?q.weight:0,r=ok?Math.round(q.reason*linked/groups.length/(1+extras*.5)):0;truth+=t;reason+=r;detail.push({id:q.id,title:q.title,ok,exact:linked===groups.length,extras,missing:groups.filter(g=>!g.some(e=>refs.includes(e)&&has(e))).map(g=>g[0]),t,r});}
 if(d.alternatives==='tested'&&has('E08')&&has('E10'))reason+=6;
 const c=s.choice;let process=0;
 if(['E01','E02','E03'].every(has))process+=5;
 if(s.sent.ada&&['E01','E03'].every(e=>s.sent.ada.refs?.includes(e)))process+=5;
 if(s.mail.forensics&&has('E07')&&s.mail.discovery&&has('E08'))process+=5;
 if(has('E05')&&has('E10')&&(d.route_refs||[]).includes('E05')&&(d.sequence_refs||[]).includes('E10'))process+=5;
 let expression=(d.limit==='bounded'?5:0)+(d.unknown==='open'?5:0);
 const core=detail.filter(x=>['suspect','route','sequence','motive','contact'].includes(x.id)).every(x=>x.ok&&x.exact)&&d.alternatives==='tested'&&has('E08')&&has('E10');
 if(d.confidence==='provisional'||d.confidence==='supported'&&core||d.decision==='defer')expression+=5;
 if(!Object.keys(s.save).length)expression=0;const ending=d.decision==='defer'?'R4':d.suspect!=='daniel'?'R3':core&&d.confidence==='supported'?'R1':d.confidence==='provisional'?'R2':'R3';
 return {truth,reason,process,expression,total:truth+reason+process+expression,ending,detail,choices:{...c}};
}
window.GH={state,put,reset,exported,imported,events,ready,receive,grade,E,R,M,get available(){return available;}};
})();
