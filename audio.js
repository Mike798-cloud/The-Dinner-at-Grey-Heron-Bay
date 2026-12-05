/* 环境音与交互音效：Web Audio 合成，无外部音频文件，默认关闭，可在设置中开启 */
(()=>{'use strict';
const KEY='gh_audio_v1';
function load(){let d={on:false,rain:false,vol:0.5};try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r)d=Object.assign(d,r);}catch(_){}return d;}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(_){}}
let ctx=null,master=null,rainGain=null,rainSource=null,noiseBuf=null;
function ensure(){if(ctx)return true;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();master=ctx.createGain();master.connect(ctx.destination);applyVol();return true;}catch(e){return false;}}
function applyVol(){if(master){const d=load();master.gain.value=d.on?d.vol:0;}}
function makeNoise(){if(noiseBuf)return;const len=ctx.sampleRate*2;noiseBuf=ctx.createBuffer(1,len,ctx.sampleRate);const ch=noiseBuf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;}
function startRain(){if(!ensure()||rainGain)return;makeNoise();const src=ctx.createBufferSource();src.buffer=noiseBuf;src.loop=true;rainSource=src;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=320;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=950;rainGain=ctx.createGain();rainGain.gain.value=0.16;src.connect(hp);hp.connect(lp);lp.connect(rainGain);rainGain.connect(master);src.start();}
function stopRain(){if(rainSource){try{rainSource.stop();rainSource.disconnect();}catch(_){}rainSource=null;}if(rainGain){try{rainGain.disconnect();}catch(_){}rainGain=null;}}
function blip(freq,dur,type,g){if(!ensure())return;const o=ctx.createOscillator(),gn=ctx.createGain();o.type=type||'sine';o.frequency.value=freq;gn.gain.value=g||0.12;o.connect(gn);gn.connect(master);const t=ctx.currentTime;gn.gain.setValueAtTime(gn.gain.value,t);gn.gain.exponentialRampToValueAtTime(0.001,t+dur);o.start(t);o.stop(t+dur);}
function noiseHit(dur,g){if(!ensure())return;makeNoise();const src=ctx.createBufferSource(),gn=ctx.createGain(),f=ctx.createBiquadFilter();src.buffer=noiseBuf;f.type='bandpass';f.frequency.value=1800;gn.gain.value=g||0.1;src.connect(f);f.connect(gn);gn.connect(master);const t=ctx.currentTime;gn.gain.setValueAtTime(gn.gain.value,t);gn.gain.exponentialRampToValueAtTime(0.001,t+dur);src.start(t);src.stop(t+dur);}
function sfx(kind){const d=load();if(!d.on)return;if(kind==='paper')noiseHit(0.12,0.1);else if(kind==='click')blip(620,0.05,'sine',0.07);else if(kind==='type')blip(860,0.03,'square',0.03);else if(kind==='bell'){blip(660,0.28,'sine',0.11);setTimeout(()=>blip(495,0.38,'sine',0.09),250);}}
window.GHA={
 state:load,
 toggle(on){if(on){ensure();if(ctx?.state==='suspended')ctx.resume();}const d=load();d.on=on;save(d);if(!on)stopRain();else if(d.rain)startRain();applyVol();},
 toggleRain(on){const d=load();d.rain=on;save(d);if(on&&d.on)startRain();else stopRain();},
 setVol(v){const d=load();d.vol=v;save(d);applyVol();},
 play(kind){try{sfx(kind);}catch(_){}},
 resume(){if(ensure()&&ctx.state==='suspended')ctx.resume();}
};
document.addEventListener('pointerdown',()=>{if(load().on)GHA.resume();},{once:true});
})();
