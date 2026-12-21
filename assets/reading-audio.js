(() => {
"use strict";
const tracks = ["https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_00_wharton_64kb.mp3","https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_01_wharton_64kb.mp3","https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_02_wharton_64kb.mp3","https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_03_wharton_64kb.mp3","https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_04_wharton_64kb.mp3","https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_05_wharton_64kb.mp3","https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_06_wharton_64kb.mp3","https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_07_wharton_64kb.mp3","https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_08_wharton_64kb.mp3","https://www.archive.org/download/ethan_frome_0802_librivox/ethanfrome_09_wharton_64kb.mp3"];
const plan = [[[0,0,25.3,715.38]],[[0,0,715.38,1349.82]],[[0,0,1349.82,1529.2],[1,9,24.28,507.72]],[[1,0,507.72,943.75],[2,22,22.48,262.41]],[[2,0,262.41,924.12]],[[2,0,924.12,992.55],[3,8,25.88,607.39]],[[3,0,607.39,669.2],[4,4,21.94,598.59]],[[4,0,598.59,1217.75]],[[4,0,1217.75,1341.05],[5,10,24.58,513.91]],[[5,0,513.91,647.05],[6,9,25.8,493.12]],[[6,0,493.12,555.08],[7,5,24.69,653.34]],[[7,0,653.34,1298.82]],[[7,0,1298.82,1424.8],[8,12,22.16,480.48]],[[8,0,480.48,974.5]],[[9,0,25.86,644.27]],[[9,0,644.27,1259.94]],[[9,0,1259.94,1851.01]],[[9,0,1851.01,2365.2]]];
const stamp = v => {v=Math.max(0,Math.floor(v)); return `${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`;};
const duration = row => row.reduce((s,x)=>s+x[3]-x[2],0);
const mins = row => Math.max(1, Math.round(duration(row)/60));
const saved = {get(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}};
const style = document.createElement('style');
style.textContent = `
  .ef-mode{display:flex;gap:8px;margin:16px 0 10px}.ef-mode button{flex:1}
  .ef-audio button,.ef-mode button{font:inherit;font-size:14px;font-weight:650;padding:9px 11px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);cursor:pointer;min-height:44px}
  .ef-mode button[aria-pressed=true],.ef-audio #ef-play{background:var(--teal);color:#103631;border-color:var(--teal)}
  .ef-audio button:disabled{opacity:.4;cursor:default}.ef-audio button:focus-visible,.ef-mode button:focus-visible,.ef-audio input:focus-visible,.ef-audio select:focus-visible{outline:2px solid var(--amber);outline-offset:2px}
  .ef-audio{background:var(--card);border:1px solid var(--line);border-radius:14px;margin:0 0 20px;padding:14px;color:var(--ink)}
  .ef-audio[hidden],article[hidden],.ef-audio [hidden]{display:none!important}
  .ef-audio h2{font-family:var(--serif);font-size:19px;line-height:1.3}.ef-narrator,.ef-help,.ef-time,.ef-source{font-size:13px;color:var(--muted)}
  .ef-narrator{margin-top:3px}.ef-time{display:flex;justify-content:space-between;direction:ltr;font-variant-numeric:tabular-nums}
  .ef-audio #ef-seek{display:block;width:100%;height:33px;accent-color:var(--teal)}
  .ef-transport,.ef-parts{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px;align-items:center}.ef-transport #ef-play{min-width:78px}.ef-audio select{background:var(--bg);color:var(--ink);border:1px solid var(--line);min-height:44px;padding:4px 7px;border-radius:9px;font:inherit;font-size:14px}
  .ef-parts button[aria-current=true]{color:var(--teal);border-color:var(--teal)}.ef-help{margin-top:9px}.ef-source{margin-top:8px}.ef-foc{scroll-margin-top:20px;outline:2px solid transparent}.ef-foc:focus{outline-color:var(--teal);outline-offset:4px}
  .ef-home-note{margin:16px 0 0;color:var(--muted);font-size:14px}
  @media(max-width:380px){.ef-audio{padding:11px}.ef-audio button{padding:8px}.ef-transport{gap:6px}}
`;
document.head.append(style);
if (document.body.hasAttribute('data-path')) {
  document.querySelectorAll('.node[data-day]').forEach(node=>{
    const item=plan[+node.dataset.day-1], label=node.querySelector('.ww');
    if(item&&label) label.textContent+=` · ~${mins(item)} min audio`;
  });
  const note=document.createElement('p'); note.className='ef-home-note';
  note.textContent='Read or listen to the same section each day. Audiobook read by Elizabeth Klett.';
  document.querySelector('.path')?.before(note);
  return;
}
const day = +document.body.dataset.day, row = plan[day-1], article = document.querySelector('article');
if(!row || !article) return;
const all = duration(row), marks = row.map((_,i)=>duration(row.slice(0,i)));
const modeKey='ef-view-v1', audioKey=`ef-listen-v1-${day}`, speedKey='ef-speed-v1';
const modes=document.createElement('div'); modes.className='ef-mode'; modes.setAttribute('role','group'); modes.setAttribute('aria-label','Reading mode');
modes.innerHTML='<button type="button" data-mode="read">Read</button><button type="button" data-mode="listen">Listen</button><button type="button" data-mode="both">Both</button>';
const panel=document.createElement('section'); panel.className='ef-audio'; panel.hidden=true; panel.setAttribute('aria-labelledby','ef-audio-title');
panel.innerHTML=`<h2 id="ef-audio-title">Day ${day} audio · ~${mins(row)} min</h2><p class="ef-narrator">Elizabeth Klett · LibriVox</p>
  <audio preload="none" playsinline></audio>
  <input id="ef-seek" aria-label="Position in today’s audio" type="range" min="0" max="${all}" step="any" value="0">
  <div class="ef-time"><span id="ef-elapsed">0:00</span><span>${stamp(Math.round(all))}</span></div>
  <div class="ef-transport"><button id="ef-play" type="button">Play</button><button id="ef-back" type="button" aria-label="Back 15 seconds">−15s</button><button id="ef-fwd" type="button" aria-label="Forward 15 seconds">+15s</button><select id="ef-speed" aria-label="Playback speed"><option value=".75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="1.75">1.75×</option><option value="2">2×</option></select></div>
  <div class="ef-parts"><button id="ef-jump" type="button">Find my place in the text</button></div>
  <p id="ef-status" class="ef-help" role="status" hidden></p>
  <p class="ef-help">Audio starts and stops at today’s reading breaks. Finding your place mid-track is approximate.</p>
  <p class="ef-source"><a id="ef-original" href="https://librivox.org/ethan-frome-by-edith-wharton/" target="_blank" rel="noopener noreferrer">Full LibriVox recording</a> <a id="ef-fallback" hidden target="_blank" rel="noopener noreferrer">Open this track</a></p>`;
const firstMark=document.querySelector('.mark');
(firstMark||article).before(modes,panel);
const qs = sel=>panel.querySelector(sel), audio=qs('audio'), seek=qs('#ef-seek'), play=qs('#ef-play'), speed=qs('#ef-speed'), jump=qs('#ef-jump');
const parts=qs('.ef-parts'), status=qs('#ef-status'), fallback=qs('#ef-fallback');
const pars=[...article.querySelectorAll('p')];
const sizes=pars.map(x=>Math.max(1,x.textContent.trim().split(/\s+/).length));
let mode='read', pos=0, part=0, mediaPart=-1, pending=null, running=false, frame=0, last=-1, drag=false, speedVal=Number(saved.get(speedKey)||1);
if (![.75,1,1.25,1.5,1.75,2].includes(speedVal)) speedVal=1;
speed.value=String(speedVal===.75?'.75':speedVal);
function findPart(x){return row.length===2 && x>=marks[1] ? 1 : 0;}
function say(msg){status.textContent=msg;status.hidden=!msg;}
function failure(){running=false;say('Playback didn’t start. Tap Play to try again, or open the original track.');fallback.href=tracks[row[part][0]]+'#t='+Math.floor(row[part][2]+pos-marks[part]);fallback.hidden=false;paint();}
function paint(){
  if(!drag) seek.value=String(pos);
  seek.setAttribute('aria-valuetext',`${stamp(pos)} of ${stamp(all)}`);
  qs('#ef-elapsed').textContent=stamp(pos);
  const label=running?'Pause':pos>=all-.05?'Replay':'Play';
  if(play.textContent!==label) play.textContent=label;
  for (const b of parts.querySelectorAll('[data-part]')) b.setAttribute('aria-current',String(+b.dataset.part===part));
}
function save(force=false){const whole=Math.floor(pos);if(force||whole!==last){last=whole;saved.set(audioKey,Math.round(pos*10)/10);}}
function setMode(m){if(!['read','listen','both'].includes(m))m='read';mode=m;for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.mode===m));panel.hidden=m==='read';article.hidden=m==='listen';if(m==='read') stop();saved.set(modeKey,m);}
for (const b of modes.children) b.addEventListener('click',()=>setMode(b.dataset.mode));
const buttons=row.length===1?[]:row.map((r,i)=>{const b=document.createElement('button');b.type='button';b.textContent=`Part ${i+1}`;b.dataset.part=i;b.addEventListener('click',()=>go(marks[i],true));parts.insertBefore(b,jump);return b;});
function stop(){running=false;audio.pause();if(frame)cancelAnimationFrame(frame);frame=0;paint();save(true);}
function tick(){
  if (!running || mediaPart<0 || pending!==null || audio.seeking || audio.paused) return;
  const r=row[part], t=audio.currentTime;
  if (t<r[2]-.25) return;
  if (t>=r[3]-.035) {
    if (part+1<row.length){go(marks[part+1],true,true);return;}
    pos=all;stop();say('Day audio complete.');return;
  }
  pos=Math.min(all,marks[part]+Math.max(0,t-r[2]));paint();save();
}
function loop(){if(frame)cancelAnimationFrame(frame);function each(){frame=0;tick();if(running&&!frame)frame=requestAnimationFrame(each);}if(running)frame=requestAnimationFrame(each);}
function seekMedia(){if(pending===null||audio.readyState<1)return;try{audio.currentTime=pending;pending=null;}catch{}}
function go(val, start, keepPlaying=false){
  pos=Math.min(all,Math.max(0,val));
  part=findPart(pos); say(''); fallback.hidden=true;
  if(pos>=all-.035){pos=all;stop();return;}
  const r=row[part];
  if (!start && !running && mediaPart!==part){paint();save(true);return;}
  pending=r[2]+pos-marks[part];
  if (mediaPart!==part){mediaPart=part; audio.src=tracks[r[0]]+`#t=${pending.toFixed(2)},${r[3]}`;audio.preload='metadata';}
  seekMedia(); audio.playbackRate=speedVal;
  if(start||keepPlaying){running=true; audio.play().catch(e=>{if(running && e.name!=='AbortError') failure();});loop();}
  paint();save(true);
}
audio.addEventListener('loadedmetadata',()=>{seekMedia();audio.playbackRate=speedVal;});
audio.addEventListener('timeupdate',tick);
audio.addEventListener('ended',()=>{if(!running)return;if(part+1<row.length)go(marks[part+1],true,true);else{pos=all;stop();say('Day audio complete.');}});
audio.addEventListener('pause',()=>{if(!running)return;const end=row[part][3];if(audio.currentTime>=end-.25){if(part+1<row.length)go(marks[part+1],true,true);else{pos=all;stop();say('Day audio complete.');}}});
audio.addEventListener('error',failure);
play.addEventListener('click',()=>running?stop():go(pos>=all-.05?0:pos,true));
qs('#ef-back').addEventListener('click',()=>go(pos-15,running));qs('#ef-fwd').addEventListener('click',()=>go(pos+15,running));
seek.addEventListener('input',()=>{drag=true;qs('#ef-elapsed').textContent=stamp(+seek.value);});
seek.addEventListener('change',()=>{drag=false;go(+seek.value,running);});
speed.addEventListener('change',()=>{speedVal=+speed.value;audio.playbackRate=speedVal;saved.set(speedKey,speedVal);});
jump.addEventListener('click',()=>{
  if(mode==='listen') setMode('both');
  const lo=row[part][1], hi=row[part+1]?.[1]??pars.length, length=row[part][3]-row[part][2];
  let left=Math.max(0,Math.min(1,(pos-marks[part])/length))*sizes.slice(lo,hi).reduce((a,b)=>a+b,0), i=lo;
  while(i+1<hi&&left>=sizes[i]){left-=sizes[i];i++;}
  const p=pars[i]; if(p){p.tabIndex=-1;p.classList.add('ef-foc');p.focus({preventScroll:true});p.scrollIntoView({block:'start'});}
});
window.addEventListener('pagehide',()=>{if(mediaPart===part)tick();save(true);});
const remembered=Number(saved.get(audioKey)||0);pos=Math.max(0,Math.min(all,remembered));part=findPart(pos);paint();setMode(saved.get(modeKey)||'read');

})();
