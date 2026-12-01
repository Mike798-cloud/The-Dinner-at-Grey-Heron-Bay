/* Investigation questions and earned leads; no real-time waiting. */
(()=>{'use strict';
const tracks=[
{id:'photo',title:'宣传图裁去了哪里',body:'把庄园出售页与露西交付的同一张照片放在一起看。',refs:['E02'],claim:'route',link:'manor.html#/article/sale',label:'庄园出售页'},
{id:'door',title:'东侧究竟封了什么',body:'施工范围、门锁交接与丹尼尔的说法是否谈的是同一处？',refs:['E03','E05'],claim:'route',link:'ward.html#/article/works',label:'沃德的工程记录'},
{id:'visit',title:'餐后谁到过书房',body:'将送茶、进入书房与返回的陈述分开核对，保留约数。',refs:['E04','E06'],claim:'sequence',link:'desk.html#/letter/ada',label:'厨房记录与艾达来信'},
{id:'trace',title:'衣物痕迹怎样留下',body:'取得物证摘要以后，还需要解释发现后的接触。',refs:['E07','E08'],claim:'contact',link:'desk.html#/compose/forensics',label:'物证核查申请'},
{id:'papers',title:'项目费用与往来文件',body:'先读费用页，再核对异议、收件记录与原件去向。',refs:['E09','E10'],claim:'motive',link:'collins.html#/article/project',label:'物业项目说明'},
{id:'departure',title:'露西离开之后',body:'争执不能代替行程记录，问问实际接送她的人。',refs:['E11'],claim:'alibi',link:'forum.html#/article/taxi',label:'诺拉的接送说明'}];
function stage(){const s=GH.state();if(!GH.E('E02'))return {n:1,title:'委托与照片',text:'先看露西指出的照片。书房宣传图的署名通向原始交付页。',href:'manor.html#/article/sale',label:'查看庄园使用的照片'};
if(!GH.E('E03'))return {n:2,title:'一扇门的去向',text:'完整画面里还有一扇门。沃德的工程记录能够说明当时修了什么。',href:'ward.html#/article/works',label:'查阅施工记录'};
if(!GH.E('E06'))return {n:3,title:'餐后的几段经过',text:'门位只是一个起点。把送茶、进入书房和返回起居室的陈述分别问清。',href:'desk.html#/mail',label:'整理人物来信'};
if(!GH.E('E08'))return {n:4,title:'还需要另一种解释',text:'衣物有了待查记录。先取得核查摘要，再问发现后的救助过程。',href:'desk.html#/mail',label:'查看待处理询问'};
if(!GH.E('E10'))return {n:5,title:'买方收到的文件',text:'公开的项目说明列有买方联系人。可向买方申请其实际收到的费用页与回函。',href:'collins.html#/article/project',label:'追查交易文件'};
return {n:6,title:'交付之前',text:GH.E('E11')?'把已经核查的事实和仍然未知的部分写入报告。':'关键材料已有着落，露西的独立行程仍可向诺拉确认。',href:GH.E('E11')?'desk.html#/report':'forum.html#/article/taxi',label:GH.E('E11')?'整理报告草稿':'核对露西的行程'};}
function openTracks(){return tracks.filter(t=>({photo:GH.E('E01')||GH.E('E02'),door:GH.E('E02'),visit:GH.E('E03'),trace:GH.E('E06'),papers:GH.E('E05'),departure:GH.E('E05')||GH.R('taxi')}[t.id]));}
function required(id){const m=GH_STORY.mails.find(m=>m.id===id);return (m?.needs||[]).map(e=>e==='E09'&&!GH.E('E09')&&GH.E('E15')?'E15':e);}
function sendCheck(id,refs){const missing=required(id).filter(e=>!refs.includes(e));return missing.length?'请附上这次询问依据的材料：'+missing.map(e=>GH_DATA.evidence[e][0]).join('、')+'。':'';}
window.GH_CASE={tracks,openTracks,stage,required,sendCheck};
})();
