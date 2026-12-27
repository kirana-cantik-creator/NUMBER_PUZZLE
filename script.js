'use strict';
/* ---------- logika puzzle ---------- */
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const goal=n=>Array.from({length:n*n},(_,i)=>(i+1)%(n*n));
const near=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs((a/n|0)-(b/n|0))===1;
const solved=t=>t.every((v,i)=>v===(i+1)%t.length);
/* path = posisi kosong yang harus dilalui untuk kembali ke solusi */
function move(s,i){const b=s.t.indexOf(0);if(!near(b,i,s.n))return false;s.t[b]=s.t[i];s.t[i]=0;if(s.path[s.path.length-1]===i)s.path.pop();else s.path.push(b);return true}
/* acak dengan langkah sah: selalu solvable */
function shuffle(n,steps,r=Math.random){const s={n,t:goal(n),path:[]};let prev=-1,seen=new Map([[s.t.join(),0]]);
 for(let k=0;k<steps||solved(s.t);k++){const b=s.t.indexOf(0),o=[b-n,b+n,b-1,b+1].filter(i=>i>=0&&i<n*n&&near(b,i,n)&&i!==prev);move(s,o[r()*o.length|0]);prev=b;
  const key=s.t.join(),at=seen.get(key);if(at!==undefined&&at<s.path.length)s.path.length=at;else seen.set(key,s.path.length)}
 return s}
function solvable(t,n){const a=t.filter(v=>v);let inv=0;a.forEach((v,i)=>{for(let j=i+1;j<a.length;j++)if(v>a[j])inv++});return n%2?inv%2===0:(inv+n-(t.indexOf(0)/n|0))%2===1}
const full=n=>Math.min(n*n*n*6,2500);
function level(L){const n=3+Math.min(5,(L-1)/170|0),f=((L-1)%170)/170;return shuffle(n,Math.round(8+f*full(n)*.6+(n-3)*12),rng(L*7919))}
/* solusi terpendek (IDA*); null bila terlalu berat */
function best(t,n,max=3e6){t=[...t];const d=(v,i)=>Math.abs((v-1)%n-i%n)+Math.abs(((v-1)/n|0)-(i/n|0)),out=[];let left=max;
 const h0=t.reduce((a,v,i)=>v?a+d(v,i):a,0);let bound=h0;
 function dfs(b,g,h,prev){if(!h)return 0;const f=g+h;if(f>bound)return f;if(--left<0)return -1;let min=1e9;
  for(const i of[b-n,b+n,b-1,b+1]){if(i<0||i>=n*n||i===prev||!near(b,i,n))continue;const v=t[i],nh=h-d(v,i)+d(v,b);t[b]=v;t[i]=0;out.push(i);
   const x=dfs(i,g+1,nh,b);if(x===0)return 0;out.pop();t[i]=v;t[b]=0;if(x<0)return -1;min=Math.min(min,x)}return min}
 while(true){const x=dfs(t.indexOf(0),0,h0,-1);if(x===0)return out;if(x<0||x>80)return null;bound=x}}
if(typeof module!=='undefined')module.exports={best,goal,move,shuffle,solvable,solved,level,rng};
if(typeof document!=='undefined')(()=>{
/* ---------- data ---------- */
const KEY='kirana-v1',fresh=()=>({lang:'id',theme:'pink',sfx:1,music:0,vol:.6,vib:1,anim:1,timer:1,level:1,done:{},best:{},daily:{},board:[],played:0,won:0,moves:0,secs:0,xp:0,coins:0,streak:0,tut:0,save:null,owned:{},notes:[],voice:1,praise:['Semangat ya!','Kamu hebat!','Kamu pintar!','Masya Allah, keren!','Ayo, kamu pasti bisa!','Hai, aku Kirana. Yuk main!'].map(t=>({t,a:null})),skin:'std',frame:'std'});
let D=fresh();try{Object.assign(D,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal');
const L=(id,en)=>D.lang==='id'?id:en;
const themes={pink:'Pink Kirana',wood:'Wooden Classic',rainbow:'Rainbow',galaxy:'Galaxy',neon:'Neon',candy:'Candy',ocean:'Ocean',forest:'Forest',gold:'Gold',dark:'Dark Mode'};
const shop={skin:{std:['Klasik',0],circle:['Bulat',30],gloss:['Permen',60],arab:['Angka Arab',90],roman:['Romawi',120]},frame:{std:['Standar',0],wood:['Kayu',40],flower:['Bunga',80],night:['Malam',120]}};
const roman=v=>[[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((o,[k,c])=>{while(v>=k){o+=c;v-=k}return o},'');
const label=v=>D.skin==='arab'?String(v).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]):D.skin==='roman'?roman(v):v;
const cap=window.Capacitor?.Plugins?.App;
let G=null,view='home',paused=false,auto=0,page=0;
/* ---------- audio & getar ---------- */
let ac,mt,note=0;
function tone(f,d=.08,delay=0,v=1){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.frequency.value=f;g.gain.setValueAtTime(Math.max(.001,D.vol*.2*v),t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx=f=>D.sfx&&tone(f);
function music(){clearInterval(mt);const m=[523,659,784,1047,988,784,880,0,698,880,1047,880,784,659,587,0,659,784,988,784,880,698,587,0,698,659,587,494,523,0,523,0],bass=[131,175,147,196];
 if(D.music)mt=setInterval(()=>{if(document.hidden)return;const i=note++%m.length;if(m[i])tone(m[i],.4,0,.3);if(i%8===0)tone(bass[i/8|0],1.6,0,.5)},300)}
/* ---------- tampilan ---------- */
const btn=(a,label,cls='',off)=>`<button data-a="${a}" class="${cls}" ${off?'disabled':''}>${label}</button>`;
const head=t=>`<div>${btn('home','⬅ '+L('Beranda','Home'))}</div><h2>${t}</h2>`;
const clock=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
const today=(d=new Date())=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const pages={
home:()=>`<img class="logo" src="assets/icon-512.png" alt="Kirana Number Puzzle"><h1>KIRANA NUMBER PUZZLE</h1><div>⭐ Level ${1+(D.xp/500|0)} · ${D.xp} XP · 🪙 ${D.coins}</div>
<div class="g">${D.save?btn('resume','▶ '+L('Lanjutkan','Continue'),'p'):''}${btn('go:levels','🗺️ Campaign (1000)','p')}${btn('go:sizes:classic','🧩 Classic')}${btn('go:sizes:time','⏱️ Time Challenge')}${btn('go:sizes:moves','👣 Move Challenge')}${btn('go:daily','📅 Daily Puzzle')}${btn('endless','♾️ Endless')}${btn('go:sizes:relax','🌸 Relax')}${btn('go:stats','🏆 '+L('Statistik','Stats'))}${btn('go:themes','🎨 '+L('Tema','Themes'))}${btn('go:settings','⚙️ '+L('Pengaturan','Settings'))}${btn('go:notes','📝 Catatan Kirana')}${btn('go:voices','🎤 Sapaan Kirana')}${btn('go:sync','☁️ Sinkron Gist')}${btn('go:info','ℹ️ Info & Pembaruan')}${btn('go:shop','🛍️ '+L('Toko','Shop'))}${btn('tutor','🎓 Tutorial')}${cap?btn('exit','🚪 '+L('Keluar','Exit')):''}${btn('go:about','💗 '+L('Tentang','About'))}</div>`,
sizes:m=>head(L('Pilih ukuran papan','Choose board size'))+`<div class="g">${[3,4,5,6,7,8].map(n=>btn(`start:${m}:${n}`,`${n}×${n}<br>${['Beginner','Easy','Medium','Hard','Expert','Master'][n-3]}`,'p')).join('')}</div>`,
levels:()=>head(`Level ${page*20+1}–${page*20+20}`)+`<div class="g g5">${Array.from({length:20},(_,i)=>{const n=page*20+i+1;return btn('lvl:'+n,n+'<br>'+('★'.repeat(D.done[n]||0)||'·'),D.done[n]?'p':'',n>D.level)}).join('')}</div><div class="g g3">${btn('pg:-1','◀','',!page)}${btn('pg:0',L('Level saya','My level'))}${btn('pg:1','▶','',page>=49)}</div>`,
daily:()=>{const d=new Date(),y=d.getFullYear(),m=d.getMonth(),len=new Date(y,m+1,0).getDate();return head('📅 '+today())+`<div class="card g g5">${Array.from({length:len},(_,i)=>`<div>${i+1}<br>${D.daily[`${y}-${m+1}-${i+1}`]?'💖':'·'}</div>`).join('')}</div>${btn('daily',L('Mainkan hari ini','Play today'),'p')}`},
stats:()=>{const w=D.won,ach=[[w>=1,L('Kemenangan pertama','First win')],[w>=10,L('10 puzzle selesai','10 puzzles solved')],[w>=100,L('100 puzzle selesai','100 puzzles solved')],[D.level>100,'Campaign 100'],[D.streak>=5,'Endless 5'],[Object.keys(D.daily).length>=7,L('7 tantangan harian','7 daily puzzles')],[Object.keys(D.best).some(k=>k>='6'),L('Penakluk 6×6+','6×6+ conqueror')]];
return head('🏆 '+L('Statistik','Statistics'))+`<div class="card">${L('Dimainkan','Played')}: ${D.played}<br>${L('Selesai','Solved')}: ${w}<br>${L('Total langkah','Total moves')}: ${D.moves}<br>${L('Total waktu','Total time')}: ${clock(D.secs)}</div><div class="card"><h2>${L('Rekor pribadi','Personal bests')}</h2>${Object.entries(D.best).map(([n,b])=>`${n}×${n}: ⏱ ${clock(b.time)} · 👣 ${b.moves}`).join('<br>')||L('Selesaikan satu puzzle untuk membuat rekor.','Solve a puzzle to set a record.')}</div><div class="card"><h2>Leaderboard ${L('lokal','(local)')}</h2>${D.board.map((r,i)=>`${i+1}. ${r[0]} (${r[1]}×${r[1]})`).join('<br>')||'-'}</div><div class="card"><h2>Achievement</h2>${ach.map(a=>(a[0]?'🏅 ':'🔒 ')+a[1]).join('<br>')}</div>`},
themes:()=>head('🎨 '+L('Koleksi tema','Themes'))+`<div class="g">${Object.entries(themes).map(([k,v])=>btn('theme:'+k,(D.theme===k?'✔ ':'')+v,D.theme===k?'p':'')).join('')}</div>`,
settings:()=>head('⚙️ '+L('Pengaturan','Settings'))+`<div class="g">${[['sfx',L('Efek suara','Sound')],['music',L('Musik','Music')],['vib',L('Getaran','Vibration')],['anim',L('Animasi','Animation')],['timer','Timer']].map(([k,v])=>btn('tog:'+k,v+': '+(D[k]?'ON':'OFF'),D[k]?'p':'')).join('')}${btn('lang','🌐 '+L('Bahasa Indonesia','English'))}${btn('mute','🔇 Mute')}${btn('full','⛶ Fullscreen')}</div><label>Volume <input type="range" id="vol" min="0" max="1" step=".1" value="${D.vol}"></label><p>${btn('reset',L('Hapus semua data','Reset all data'))}</p>`,
shop:()=>head('🛍️ '+L('Toko','Shop')+' · 🪙 '+D.coins)+Object.entries(shop).map(([type,items])=>`<h2>${type==='skin'?L('Skin angka','Number skins'):L('Desain papan','Board designs')}</h2><div class="g">${Object.entries(items).map(([k,[name,cost]])=>{const own=!cost||D.owned[type+k];return btn(`buy:${type}:${k}`,`${name}<br>${D[type]===k?'✔':own?L('Pakai','Use'):'🪙 '+cost}`,D[type]===k?'p':'',!own&&D.coins<cost)}).join('')}</div>`).join(''),
about:()=>head('Kirana Number Puzzle')+`<img class="logo" src="assets/icon-512.png" alt="Logo"><p>${L('Dibuat oleh','Created by')}:<br><b>KIRANA CANTIK</b></p><p>${L('Geser angka hingga berurutan dari 1, dengan kotak kosong di akhir.','Slide the numbers into order from 1, with the gap last.')}</p>`};
function show(v,arg){stopAuto();view=v;modal.hidden=true;app.className='';app.innerHTML=pages[v](arg);if(v!=='home'&&!history.state)history.pushState(1,'');scrollTo(0,0)}
function dialog(html){modal.innerHTML=`<div>${html}</div>`;modal.hidden=false}
let pending;const ask=(text,fn)=>{paused=true;pending=fn;dialog(`<p>${text}</p><div class="g">${btn('no',L('Batal','Cancel'))}${btn('yes',L('Ya','Yes'),'p')}</div>`)};
/* ---------- permainan ---------- */
function start(mode,n,lv){const seed=+today().split('-').map(x=>x.padStart(2,'0')).join('');
 const p=mode==='campaign'?level(lv):mode==='daily'?shuffle(4,120,rng(seed)):mode==='tutorial'?shuffle(3,4):shuffle(n,mode==='endless'?Math.min(full(n),20+D.streak*25):full(n));
 G={...p,mode,lv,init:{t:[...p.t],path:[...p.path]},par:p.path.length,moves:0,time:0,undo:[],helped:false,date:today()};D.played++;if(mode==='tutorial'){G.helped=true;play();hint();return}play();
 if(!D.tut){D.tut=1;save();dialog(`<h2>${L('Cara bermain','How to play')}</h2><p>${L('Ketuk atau geser angka di samping kotak kosong. Susun 1, 2, 3 dan seterusnya. Coba ikuti kotak yang berkedip!','Tap or swipe a number next to the gap. Order them 1, 2, 3 and so on. Try the glowing tile!')}</p>${btn('tut',L('Ayo coba','Try it'),'p')}`);paused=true}}
const limit=()=>G.mode==='time'?Math.max(90,G.par*3):G.mode==='moves'?Math.ceil(G.par*1.5)+10:0;
function play(){show('home');view='game';paused=false;if(!history.state)history.pushState(1,'');app.className='play';
 app.innerHTML=`<div><h2>${G.mode==='campaign'?'Level '+G.lv:G.mode.toUpperCase()} · ${G.n}×${G.n}</h2><div class="card" id="info"></div></div><div id="board"></div><div class="g g3">${btn('undo','↩ Undo')}${btn('pause','⏸ Pause')}${btn('restart','🔁 Restart')}${btn('shuffle','🔀 Shuffle')}${btn('hint','💡 '+L('Petunjuk','Hint'))}${btn('solve','✨ '+L('Solusi','Solve'))}</div><div>${btn('preview','👁 Preview')} ${btn('home','🏠')}</div>`;
 const s=100/G.n;for(let v=1;v<G.n*G.n;v++){const e=document.createElement('div');e.className='tile';e.id='n'+v;e.style.cssText=`width:${s}%;height:${s}%;font-size:min(${30/G.n}vh,${50/G.n}vw,${200/G.n}px);--h:${(v-1)/G.n*40|0}deg`;e.innerHTML=`<b>${label(v)}</b>`;$('#board').append(e)}draw();keep()}
function draw(){G.t.forEach((v,i)=>{if(!v)return;const e=$('#n'+v);e.style.left=i%G.n*100/G.n+'%';e.style.top=(i/G.n|0)*100/G.n+'%';e.classList.remove('hint')});info()}
function info(){const m=limit();$('#info').textContent=G.mode==='relax'?'🌸 Relax':`👣 ${G.moves}${G.mode==='moves'?' / '+m:''}${D.timer||G.mode==='time'?` · ⏱ ${clock(G.mode==='time'?Math.max(0,m-G.time):G.time)}`:''}`}
function keep(){D.save=G;save()}
function slide(i,by){if(!G||paused||view!=='game'||(auto&&by!=='auto'))return;const b=G.t.indexOf(0);if(!move(G,i))return;G.moves++;if(by!=='undo')G.undo.push(b);sfx(420);if(D.vib&&navigator.vibrate)navigator.vibrate(15);draw();keep();if(G.mode==='tutorial')hint();
 if(solved(G.t))win();else if(G.mode==='moves'&&G.moves>=limit()&&!G.helped)lose()}
function end(){stopAuto();paused=true;G.over=true;D.save=null}
function lose(){end();D.streak=0;save();dialog(`<h2>${L('Belum berhasil','Out of luck')} 🥺</h2><div class="g">${btn('restart2',L('Coba lagi','Try again'),'p')}${btn('home','🏠')}</div>`)}
function win(){end();const g=G,stars=g.helped?1:g.moves<=g.par*1.2?3:g.moves<=g.par*2?2:1,score=g.helped?0:Math.max(100,Math.round(g.n*g.n*100*Math.min(1,g.par/g.moves)+Math.max(0,g.par*3-g.time)*5));
 D.won++;D.moves+=g.moves;D.secs+=g.time;D.xp+=g.helped?10:stars*g.n*10;D.coins+=g.helped?0:stars*5;
 if(!g.helped){const r=D.best[g.n]||{time:1e9,moves:1e9};D.best[g.n]={time:Math.min(r.time,g.time),moves:Math.min(r.moves,g.moves)};D.board=[...D.board,[score,g.n]].sort((a,b)=>b[0]-a[0]).slice(0,5);if(g.mode==='daily')D.daily[g.date]=1;if(g.mode==='endless')D.streak++}
 if(g.mode==='campaign'){D.done[g.lv]=Math.max(D.done[g.lv]||0,stars);D.level=Math.max(D.level,Math.min(1000,g.lv+1))}save();
 greet();if(D.sfx)[523,659,784,1047].forEach((f,i)=>tone(f,.25,i*.12));
 if(D.anim)for(let i=0;i<60;i++){const c=document.createElement('i');c.className='conf';c.style.cssText=`left:${Math.random()*100}vw;background:hsl(${i*47},90%,60%);animation-delay:${Math.random()}s`;document.body.append(c);setTimeout(()=>c.remove(),3600)}
 dialog(`<h2>${L('Alhamdulillah, selesai!','You solved it!')} 🎉</h2><h1>${'⭐'.repeat(stars)}</h1><p>👣 ${g.moves} · ⏱ ${clock(g.time)}<br>${L('Skor','Score')}: ${score}</p><div class="g">${btn('next',g.mode==='daily'?L('Kalender','Calendar'):L('Lanjut','Next'),'p')}${btn('home','🏠')}</div>`)}
function shorten(){const p=best(G.t,G.n,G.n===3?3e6:4e5);if(p&&p.length<=G.path.length)G.path=p.reverse()}
function hint(){const i=G.path[G.path.length-1],e=$('#n'+G.t[i]);if(e)e.classList.add('hint')}
function stopAuto(){clearInterval(auto);auto=0}
function home(){if(G&&view==='game'&&!G.over)keep();show('home')}
const act={
go:(v,m)=>{if(v==='levels')page=(D.level-1)/20|0;show(v,m)},home,
start:(m,n)=>start(m,+n),lvl:n=>start('campaign',0,+n),daily:()=>start('daily',4),endless:()=>start('endless',3+Math.min(5,D.streak/3|0)),
pg:d=>{page=+d?page+ +d:(D.level-1)/20|0;show('levels')},
resume:()=>{G=D.save;play()},
undo:()=>{if(G.undo.length&&!paused&&!auto)slide(G.undo.pop(),'undo')},
pause:()=>{stopAuto();paused=true;dialog(`<h2>⏸ Pause</h2><div class="g">${btn('no','▶ Resume','p')}${btn('home','🏠')}</div>`)},
no:()=>{modal.hidden=true;paused=false},yes:()=>{modal.hidden=true;paused=false;pending()},
tut:()=>{act.no();hint()},
restart2:()=>{Object.assign(G,{t:[...G.init.t],path:[...G.init.path],moves:0,time:0,undo:[],helped:false,over:false});play()},
restart:()=>ask(L('Ulangi puzzle ini?','Restart this puzzle?'),act.restart2),
shuffle:()=>ask(L('Acak puzzle baru? Di Campaign dan Daily susunan awal dipakai lagi.','New shuffle? Campaign and Daily reuse their layout.'),()=>start(G.mode,G.n,G.lv)),
hint:()=>ask(L('Tampilkan petunjuk?','Show a hint?'),()=>{shorten();hint()}),
solve:()=>ask(L('Selesaikan otomatis? Skor dan rekor tidak dihitung.','Auto solve? No score or record.'),()=>{shorten();G.helped=true;auto=setInterval(()=>{if(!paused)slide(G.path[G.path.length-1],'auto')},Math.max(15,Math.min(250,20000/G.path.length)))}),
preview:()=>{paused=true;dialog(`<div class="g" style="grid-template-columns:repeat(${G.n},1fr);gap:3px">${goal(G.n).map(v=>`<div>${v?label(v):''}</div>`).join('')}</div>${btn('no','OK','p')}`)},
next:()=>{const m=G.mode;if(m==='tutorial')home();else if(m==='campaign')start(m,0,Math.min(1000,G.lv+1));else if(m==='daily')show('daily');else if(m==='endless')act.endless();else start(m,G.n)},
tutor:()=>start('tutorial',3),exit:()=>cap&&ask(L('Keluar dari game?','Exit the game?'),()=>cap.exitApp()),
buy:(type,k)=>{const cost=shop[type][k][1];if(cost&&!D.owned[type+k]){if(D.coins<cost)return;D.coins-=cost;D.owned[type+k]=1}D[type]=k;apply();show('shop')},
theme:k=>{D.theme=k;apply();show('themes')},
tog:k=>{D[k]=D[k]?0:1;apply();music();show('settings')},
lang:()=>{D.lang=D.lang==='id'?'en':'id';apply();show('settings')},
mute:()=>{D.sfx=D.music=0;apply();music();show('settings')},
full:()=>{const d=document;d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.()},
reset:()=>ask(L('Hapus semua progres? Tidak bisa dibatalkan.','Delete all progress? This cannot be undone.'),()=>{D=fresh();apply();music();show('home')})};
function apply(){document.body.dataset.t=D.theme;document.body.dataset.s=D.skin;document.body.dataset.b=D.frame;document.body.classList.toggle('noanim',!D.anim);document.documentElement.lang=D.lang;save()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const[a,...x]=b.dataset.a.split(':');sfx(660);act[a](...x)});
document.addEventListener('input',e=>{if(e.target.id==='vol'){D.vol=+e.target.value;save()}});
let p=null;
document.addEventListener('pointerdown',e=>{const t=e.target.closest('.tile');p=e.target.closest('#board')?{x:e.clientX,y:e.clientY,i:t?G.t.indexOf(+t.id.slice(1)):-1}:null});
document.addEventListener('pointerup',e=>{if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(Math.hypot(dx,dy)<20){if(p.i>=0)slide(p.i)}else dir(Math.abs(dx)>Math.abs(dy)?(dx>0?'Right':'Left'):(dy>0?'Down':'Up'));p=null});
function dir(d){if(!G||view!=='game')return;const n=G.n,b=G.t.indexOf(0),i=b+{Left:1,Right:-1,Up:n,Down:-n}[d];if(i>=0&&i<n*n)slide(i)}
document.addEventListener('keydown',e=>{if(!/INPUT|TEXTAREA/.test(e.target.tagName)&&e.key.startsWith('Arrow')){e.preventDefault();dir(e.key.slice(5))}});
/* tombol kembali Android */
addEventListener('popstate',()=>{if(view==='game'&&modal.hidden){history.pushState(1,'');act.pause()}else if(view!=='home'){home()}});
/* ---------- catatan, sapaan, sinkron, pembaruan ---------- */
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),2800)}
let player,rec;
function say(p){toast('💗 '+p.t);if(!D.sfx)return;try{player?.pause();if(p.a){player=new Audio(p.a);player.volume=D.vol;player.play().catch(()=>{})}else{const tts=window.Capacitor?.Plugins?.TextToSpeech;
 if(tts)tts.speak({text:p.t,lang:'id-ID',pitch:1.3,volume:D.vol}).catch(()=>{});else if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(p.t);u.lang='id-ID';u.pitch=1.3;u.volume=D.vol;speechSynthesis.cancel();speechSynthesis.speak(u)}}}catch(e){}}
function greet(){if(D.voice&&D.praise.length)say(D.praise[Math.random()*D.praise.length|0])}
document.addEventListener('click',()=>greet(),{once:true});
async function record(i){if(rec){rec.stop();return}try{const st=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[],item=D.praise[i];rec=new MediaRecorder(st);rec.ondataavailable=e=>parts.push(e.data);
 rec.onstop=()=>{st.getTracks().forEach(t=>t.stop());const f=new FileReader();f.onload=()=>{item.a=f.result;rec=null;save();if(view==='voices')show('voices')};f.readAsDataURL(new Blob(parts,{type:rec.mimeType}))};
 const r=rec;r.start();setTimeout(()=>{if(r.state==='recording')r.stop()},5000);toast('🔴 Merekam (maks. 5 detik). Ketuk ⏺ lagi untuk berhenti.')}catch(e){rec=null;toast('Mikrofon tidak bisa dipakai. Cek izin aplikasi.')}}
pages.notes=()=>head('📝 Catatan Kirana')+`<textarea id="note" rows="4" maxlength="2000" placeholder="Tulis catatan..."></textarea>${btn('addnote','Simpan','p')}${D.notes.map((n,i)=>`<div class="card"><small>${esc(n.d)}</small><p class="txt">${esc(n.t)}</p>${btn('delnote:'+i,'🗑 Hapus')}</div>`).join('')}`;
pages.voices=()=>head('🎤 Sapaan Kirana')+btn('voice','Sapaan: '+(D.voice?'ON':'OFF'),'p')+D.praise.map((p,i)=>`<div class="card"><input data-p="${i}" value="${esc(p.t)}" maxlength="80"><div class="g g5">${btn('play:'+i,'▶')}${btn('rec:'+i,'⏺')}${btn('unrec:'+i,'↺','',!p.a)}${btn('delp:'+i,'✖')}<small>${p.a?'Suara rekaman':'Suara HP'}</small></div></div>`).join('')+btn('addp','➕ Tambah sapaan');
const gh=()=>{try{return JSON.parse(localStorage.getItem('kirana-gh'))||{}}catch(e){return{}}};
pages.sync=()=>head('☁️ Sinkron GitHub Gist')+`<div class="card"><p>Tempel token GitHub yang hanya berizin <b>gist</b>. Token disimpan di HP ini saja.</p><input id="token" type="password" placeholder="Token" value="${esc(gh().token||'')}"><div class="g">${btn('up','⬆ Kirim data','p')}${btn('down','⬇ Ambil data')}</div>${btn('forget','Hapus token')}</div>`;
async function api(url,token,method='GET',body){const r=await fetch(url,{method,cache:'no-store',headers:{Accept:'application/vnd.github+json',...(token&&{Authorization:'Bearer '+token})},body:body&&JSON.stringify(body)});if(!r.ok)throw Error(r.status);return r.json()}
const FILE='kirana-save.json';
async function sync(up){const c=gh();c.token=$('#token').value.trim();if(!c.token)return toast('Isi token dulu.');toast('Menghubungi GitHub...');
 try{localStorage.setItem('kirana-gh',JSON.stringify(c));const found=(await api('https://api.github.com/gists?per_page=100',c.token)).find(g=>g.files[FILE]);
 if(up){const files={[FILE]:{content:JSON.stringify(D)}};await api('https://api.github.com/gists'+(found?'/'+found.id:''),c.token,found?'PATCH':'POST',{description:'Kirana Number Puzzle',public:false,files});toast('Data terkirim ✅')}
 else{if(!found)return toast('Belum ada data di Gist.');const f=(await api('https://api.github.com/gists/'+found.id,c.token)).files[FILE],data=f.truncated?await(await fetch(f.raw_url)).json():JSON.parse(f.content);
  ask('Ganti data di HP ini dengan data dari Gist?',()=>{D=Object.assign(fresh(),data);apply();music();show('home')})}}catch(e){toast('Gagal ('+e.message+'). Cek token dan internet.')}}
const VER=window.APP_VERSION||'2.0.0',REPO=window.APP_REPO||'';
pages.info=()=>head('ℹ️ Informasi Game')+`<div class="card"><img class="logo" src="assets/icon-512.png" alt=""><h2>Kirana Number Puzzle</h2><p>Dibuat oleh<br><b>KIRANA CANTIK</b></p><p>Kritik dan saran<br>WhatsApp <b>085604987866</b></p>${btn('wa','💬 Kirim WhatsApp','p')}<p>Versi ${esc(VER)}</p>${btn('update','🔄 Cek pembaruan')}</div>`;
async function update(silent){if(!REPO){if(!silent)toast('Cek pembaruan aktif pada hasil build GitHub.');return}
 try{const rel=await api(`https://api.github.com/repos/${REPO}/releases/latest`),v=rel.tag_name.replace('v',''),newer=v.localeCompare(VER,undefined,{numeric:true})>0,apk=rel.assets.find(a=>a.name.endsWith('.apk'));
 if(newer&&apk&&view!=='game')ask(`Versi ${esc(v)} tersedia. Unduh sekarang?`,()=>window.open(apk.browser_download_url,'_blank'));else if(!silent)toast(newer?'Ada versi baru.':'Sudah versi terbaru ✅')}catch(e){if(!silent)toast('Belum bisa cek pembaruan. Cek internet dan pastikan repository publik.')}}
Object.assign(act,{addnote:()=>{const t=$('#note').value.trim();if(t){D.notes.unshift({t,d:new Date().toLocaleString('id-ID')});save();show('notes')}},
delnote:i=>ask('Hapus catatan ini?',()=>{D.notes.splice(+i,1);save();show('notes')}),
voice:()=>{D.voice=D.voice?0:1;save();show('voices')},play:i=>say(D.praise[i]),rec:i=>record(+i),unrec:i=>{D.praise[i].a=null;save();show('voices')},
delp:i=>ask('Hapus sapaan ini?',()=>{D.praise.splice(+i,1);save();show('voices')}),addp:()=>{D.praise.push({t:'Kamu hebat!',a:null});save();show('voices')},
up:()=>sync(true),down:()=>sync(false),forget:()=>{localStorage.removeItem('kirana-gh');show('sync')},
wa:()=>window.open('https://wa.me/6285604987866','_blank'),update:()=>update()});
document.addEventListener('change',e=>{const i=e.target.dataset.p;if(i!==undefined){D.praise[i].t=e.target.value;save()}});
if(window.Capacitor)setTimeout(()=>update(true),4000);
cap?.addListener('backButton',()=>{if(!modal.hidden){if(view==='game'&&G.over)home();else act.no()}else if(view==='game')act.pause();else if(view!=='home')home();else act.exit()});
setInterval(()=>{if(view==='game'&&!paused&&!auto&&!document.hidden&&G){G.time++;info();keep();if(G.mode==='time'&&G.time>=limit()&&!G.helped)lose()}},1000);
apply();music();
app.innerHTML=`<img class="logo" src="assets/icon-512.png" alt=""><h2>Kirana Cantik</h2>`;setTimeout(()=>show('home'),1200);
if(!window.Capacitor&&'serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js').catch(()=>{});
})();
