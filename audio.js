/* Optional, locally synthesised paper and rain sounds. No audio context before consent/gesture. */
(()=>{'use strict';
const LEGACY='gh_audio_v1',defaults={on:false,rain:false,vol:.5};
let memory={...defaults},ctx=null,master=null,rain=null,noise=null,bellTimer=0,lastSound=-Infinity;
const finite=(v,f)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):f;
function normal(v={}){return {on:v.on===true,rain:v.rain===true,vol:finite(v.vol,.5)};}
function hasRecord(){return !!window.GH?.state&&!!window.GH?.put;}
try{const raw=localStorage.getItem(LEGACY);if(raw){memory=normal(JSON.parse(raw));if(hasRecord()){const s=GH.state().setting;if(s['audio-on']===undefined){for(const [k,v]of Object.entries(memory))GH.put('setting','audio-'+k,v);}localStorage.removeItem(LEGACY);}}}catch(_){}
function load(){if(hasRecord()){const s=GH.state().setting;return normal({on:s['audio-on'],rain:s['audio-rain'],vol:s['audio-vol']});}return {...memory};}
function save(d){memory=normal(d);if(hasRecord()){const current=GH.state().setting;for(const [k,v]of Object.entries(memory))if(current['audio-'+k]!==v)GH.put('setting','audio-'+k,v);}else try{localStorage.setItem(LEGACY,JSON.stringify(memory));}catch(_){}return {...memory};}
function ensure(){if(ctx)return true;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();master=ctx.createGain();master.connect(ctx.destination);volume();return true;}catch(_){ctx=null;master=null;return false;}}
function audioFailed(){save({...load(),on:false});sync();window.dispatchEvent(new Event('gh-audio-failed'));}
function resume(){if(!ensure())return false;try{if(ctx.state==='suspended')Promise.resolve(ctx.resume()).catch(audioFailed);}catch(_){audioFailed();return false;}return true;}
function volume(){if(master)master.gain.value=load().on?load().vol:0;}
function makeNoise(){if(noise)return;const n=Math.max(1,Math.floor(ctx.sampleRate*2));noise=ctx.createBuffer(1,n,ctx.sampleRate);const channel=noise.getChannelData(0);for(let i=0;i<n;i++)channel[i]=Math.random()*2-1;}
function stopRain(){if(!rain)return;try{rain.src.stop();}catch(_){}for(const n of rain.nodes)try{n.disconnect();}catch(_){}rain=null;}
function startRain(){if(rain||!ctx)return;makeNoise();const src=ctx.createBufferSource(),hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=noise;src.loop=true;hp.type='highpass';hp.frequency.value=320;lp.type='lowpass';lp.frequency.value=950;gain.gain.value=.16;src.connect(hp);hp.connect(lp);lp.connect(gain);gain.connect(master);rain={src,nodes:[src,hp,lp,gain]};src.start();}
function sync(){const d=load();if(!ctx)return;volume();if(d.on&&d.rain)startRain();else stopRain();if(!d.on){clearTimeout(bellTimer);bellTimer=0;}}
function blip(freq,dur,type,gain){if(!ctx)return;const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime;osc.type=type;osc.frequency.value=freq;amp.gain.setValueAtTime(gain,t);amp.gain.exponentialRampToValueAtTime(.001,t+dur);osc.connect(amp);amp.connect(master);osc.onended=()=>{osc.disconnect();amp.disconnect();};osc.start(t);osc.stop(t+dur);}
function paper(){if(!ctx)return;makeNoise();const src=ctx.createBufferSource(),amp=ctx.createGain(),filter=ctx.createBiquadFilter(),t=ctx.currentTime;src.buffer=noise;filter.type='bandpass';filter.frequency.value=1600;src.connect(filter);filter.connect(amp);amp.connect(master);amp.gain.setValueAtTime(.075,t);amp.gain.exponentialRampToValueAtTime(.001,t+.12);src.onended=()=>{src.disconnect();filter.disconnect();amp.disconnect();};src.start(t);src.stop(t+.12);}
function play(kind){const d=load();if(!d.on||d.vol===0||!ctx)return;const now=Date.now();if(kind!=='bell'&&now-lastSound<75)return;lastSound=now;volume();if(kind==='paper')paper();else if(kind==='bell'){clearTimeout(bellTimer);blip(660,.23,'sine',.08);bellTimer=setTimeout(()=>{if(load().on)blip(495,.32,'sine',.065);bellTimer=0;},230);}else blip(kind==='type'?760:540,.035,'sine',kind==='type'?.022:.04);}
window.GHA={state:load,toggle(on){const d=load();if(on&&!resume()){save({...d,on:false});return false;}save({...d,on:!!on});sync();return true;},toggleRain(on){save({...load(),rain:!!on});sync();},setVol(v){save({...load(),vol:finite(v,.5)});sync();},play(kind){try{play(kind);}catch(_){}},resume(){if(!load().on)return false;const ok=resume();sync();return ok;}};
function activate(){if(load().on)GHA.resume();}
document.addEventListener('pointerdown',activate,{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')activate();});
document.addEventListener('click',e=>{const n=e.target.closest?.('a[href],button,summary');if(!n||n.dataset?.act==='confirm-report')return;const paperAction=n.matches?.('a[href],summary,[data-pick-photo],[data-photo-flip],[data-act=save],[data-act=diagram-zoom]')||/翻|拿起|放回|对照/.test(n.textContent||'');GHA.play(paperAction?'paper':'click');},true);
window.addEventListener('gh-sync',sync);
window.addEventListener('pagehide',()=>{clearTimeout(bellTimer);stopRain();try{if(ctx?.state==='running')Promise.resolve(ctx.suspend()).catch(()=>{});}catch(_){}});
})();
