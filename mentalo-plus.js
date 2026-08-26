"use strict";
/* ================================================================
   MENTALO+ v2 — Rangs, thèmes, avatars, packs de SONS, Collection
   Module additif : il étend l'app sans toucher au cœur du jeu.
   ================================================================ */

/* ---------------- Rangs de progression (comme les ligues) ---------------- */
const RANKS=[
  {lvl:1, n:'Bronze',   ic:'🟤'},
  {lvl:5, n:'Argent',   ic:'⚪'},
  {lvl:10,n:'Or',       ic:'🟡'},
  {lvl:15,n:'Saphir',   ic:'🔵'},
  {lvl:20,n:'Rubis',    ic:'🔴'},
  {lvl:25,n:'Émeraude', ic:'🟢'},
  {lvl:30,n:'Diamant',  ic:'💎'}
];
function rankOf(lvl){let r=RANKS[0];for(const k of RANKS){if(lvl>=k.lvl)r=k;}return r;}
function nextRank(lvl){for(const k of RANKS){if(lvl<k.lvl)return k;}return null;}

/* ---------------- Thèmes (skins de couleurs) ---------------- */
const THEMES={
  classic:{n:'Nuit',     ic:'🌙', vars:{}},
  ocean:  {n:'Océan',    ic:'🌊', lvl:4,  vars:{'--bg':'#081a2e','--card':'#0f2a45','--card2':'#143756','--line':'#27547e'}},
  foret:  {n:'Forêt',    ic:'🌲', lvl:7,  vars:{'--bg':'#0c1f10','--card':'#143019','--card2':'#1a3d21','--line':'#2f5c39'}},
  lave:   {n:'Lave',     ic:'🌋', lvl:10, vars:{'--bg':'#210d0d','--card':'#331414','--card2':'#401b1b','--line':'#63302f'}},
  galaxie:{n:'Galaxie',  ic:'🪐', lvl:14, vars:{'--bg':'#150d26','--card':'#20143a','--card2':'#291b49','--line':'#473172'}},
  royal:  {n:'Or royal', ic:'👑', lvl:18, vars:{'--bg':'#1c1604','--card':'#2c230a','--card2':'#382d0e','--line':'#60511f'}},
  neige:  {n:'Neige',    ic:'❄️', badge:'s7', cond:'Série de 7 jours', vars:{'--bg':'#101c26','--card':'#1a2c3a','--card2':'#223a4c','--line':'#3a607c','--txt2':'#a9c3d4'}}
};
function applyTheme(p){
  const t=THEMES[p&&p.theme]||THEMES.classic;
  const rs=document.documentElement.style;
  ['--bg','--card','--card2','--line','--txt2'].forEach(k=>rs.removeProperty(k));
  Object.entries(t.vars||{}).forEach(([k,v])=>rs.setProperty(k,v));
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute('content',(t.vars&&t.vars['--bg'])||'#131f24');
}

/* ---------------- Avatars à débloquer ---------------- */
const AVATARS=[
  {e:'🦖'},{e:'🦊'},{e:'🐺'},{e:'🦁'},
  {e:'🐯',lvl:3},{e:'🐉',lvl:5},{e:'🦅',lvl:7},{e:'🐬',lvl:9},
  {e:'🦍',lvl:11},{e:'🚀',lvl:13},{e:'🤖',lvl:15},{e:'👾',lvl:18},
  {e:'🎮',lvl:21},{e:'🧠',lvl:24},{e:'🥷',lvl:27},{e:'🐲',lvl:30},
  {e:'⚡',badge:'c10',cond:'Badge Combo ×10'},
  {e:'🔥',badge:'s3',cond:'Badge Échauffé (3 j)'},
  {e:'💎',badge:'perfect',cond:'Badge Sans faute'},
  {e:'🏎️',badge:'speed',cond:'Badge Éclair'},
  {e:'👑',badge:'l20',cond:'Niveau 20'},
  {e:'🌟',badge:'xp1000',cond:'1 000 XP'}
];
function lvlNow(p){return levelOf(p.xp).lvl;}
function unlockedItem(p,it){
  if(it.lvl)return lvlNow(p)>=it.lvl;
  if(it.badge)return p.badges.includes(it.badge);
  return true;
}
function condText(it){
  if(it.lvl)return 'Niveau '+it.lvl;
  return it.cond||'';
}

/* ---------------- Packs de sons (skins sonores) ----------------
   Tous les sons sont synthétisés en direct (WebAudio) : zéro fichier. */
Snd.sweep=function(f1,f2,t0,dur,type,vol){
  if(!DB.sound||!this.ctx)return;
  type=type||'sine';vol=(vol===undefined)?.2:vol;
  const o=this.ctx.createOscillator(),g=this.ctx.createGain();
  const t=this.ctx.currentTime+t0;
  o.type=type;
  o.frequency.setValueAtTime(Math.max(f1,1),t);
  o.frequency.exponentialRampToValueAtTime(Math.max(f2,1),t+dur);
  g.gain.setValueAtTime(vol,t);
  g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g);g.connect(this.ctx.destination);
  o.start(t);o.stop(t+dur+.05);
};
Snd.noise=function(t0,dur,vol,fc,ftype){
  if(!DB.sound||!this.ctx)return;
  vol=(vol===undefined)?.2:vol;fc=fc||1500;ftype=ftype||'highpass';
  const ctx=this.ctx;
  const n=Math.max(1,Math.floor(ctx.sampleRate*dur));
  const buf=ctx.createBuffer(1,n,ctx.sampleRate);
  const d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const src=ctx.createBufferSource();src.buffer=buf;
  const f=ctx.createBiquadFilter();f.type=ftype;f.frequency.value=fc;
  const g=ctx.createGain();
  const t=ctx.currentTime+t0;
  g.gain.setValueAtTime(vol,t);
  g.gain.exponentialRampToValueAtTime(.001,t+dur);
  src.connect(f);f.connect(g);g.connect(ctx.destination);
  src.start(t);
};
function pnote(f,t0,dur,v){Snd.tone(f,t0,dur,'triangle',v);Snd.tone(f*2,t0,dur*.7,'sine',v*.3);}

const SNDPACKS={
  classic:{n:'Arcade',ic:'🕹️',d:'Le son original de Mentalo',fns:{
    ok:function(){Snd.tone(660,0,.09,'triangle',.22);Snd.tone(880,.07,.12,'triangle',.22);},
    combo:function(n){Snd.tone(660,0,.09,'triangle',.22);Snd.tone(880,.07,.12,'triangle',.22);Snd.tone(1100+n*60,.15,.15,'triangle',.2);},
    bad:function(){Snd.tone(190,0,.22,'sawtooth',.14);Snd.tone(150,.1,.25,'sawtooth',.12);},
    tick:function(){Snd.tone(950,0,.04,'square',.06);},
    fanfare:function(){[523,659,784,1047].forEach(function(f,i){Snd.tone(f,i*.12,.25,'triangle',.2);});},
    record:function(){[523,659,784,1047,1319,1568].forEach(function(f,i){Snd.tone(f,i*.1,.3,'triangle',.22);});},
    chest:function(){[392,523,659,784].forEach(function(f,i){Snd.tone(f,i*.09,.2,'triangle',.2);});}
  }},
  retro:{n:'8-bit',ic:'👾',d:'Comme une console rétro',lvl:3,fns:{
    ok:function(){Snd.tone(660,0,.06,'square',.16);Snd.tone(990,.06,.09,'square',.16);},
    combo:function(n){[523,659,784].forEach(function(f,i){Snd.tone(f+n*8,i*.05,.06,'square',.16);});},
    bad:function(){Snd.sweep(220,70,0,.28,'square',.13);},
    tick:function(){Snd.tone(1300,0,.025,'square',.05);},
    fanfare:function(){[523,659,784,1047].forEach(function(f,i){Snd.tone(f,i*.09,.12,'square',.16);});},
    record:function(){[523,659,784,1047,784,1047,1319].forEach(function(f,i){Snd.tone(f,i*.08,.11,'square',.16);});},
    chest:function(){Snd.tone(988,0,.08,'square',.18);Snd.tone(1319,.08,.25,'square',.18);}
  }},
  zen:{n:'Zen',ic:'🎐',d:'Clochettes douces et calmes',lvl:6,fns:{
    ok:function(){Snd.tone(880,0,.5,'sine',.12);Snd.tone(1320,.02,.4,'sine',.05);},
    combo:function(n){Snd.tone(880,0,.4,'sine',.12);Snd.tone(1174,.12,.5,'sine',.1);},
    bad:function(){Snd.tone(196,0,.5,'sine',.12);},
    tick:function(){Snd.tone(1500,0,.03,'sine',.03);},
    fanfare:function(){[523,587,784,880].forEach(function(f,i){Snd.tone(f,i*.15,.6,'sine',.1);});},
    record:function(){[523,659,880,1047,1319].forEach(function(f,i){Snd.tone(f,i*.13,.7,'sine',.1);});},
    chest:function(){[784,988,1319].forEach(function(f,i){Snd.tone(f,i*.12,.6,'sine',.1);});}
  }},
  espace:{n:'Espace',ic:'🛸',d:'Lasers et vaisseaux',lvl:9,fns:{
    ok:function(){Snd.sweep(300,1400,0,.12,'sawtooth',.1);},
    combo:function(n){Snd.sweep(300,1400,0,.1,'sawtooth',.1);Snd.sweep(500,2000,.09,.12,'sawtooth',.09);},
    bad:function(){Snd.sweep(900,90,0,.32,'sawtooth',.12);},
    tick:function(){Snd.sweep(800,1600,0,.03,'sine',.05);},
    fanfare:function(){[0,1,2].forEach(function(i){Snd.sweep(200+i*150,1200+i*400,i*.1,.18,'sawtooth',.1);});},
    record:function(){Snd.sweep(150,2500,0,.5,'sawtooth',.12);[1568,1976,2637].forEach(function(f,i){Snd.tone(f,.45+i*.08,.15,'triangle',.12);});},
    chest:function(){Snd.sweep(400,900,0,.15,'sine',.15);Snd.sweep(600,1400,.15,.2,'sine',.15);}
  }},
  percu:{n:'Batterie',ic:'🥁',d:'Caisse claire et grosse caisse',lvl:13,fns:{
    ok:function(){Snd.noise(0,.05,.18,3000,'highpass');},
    combo:function(n){Snd.noise(0,.06,.16,1800,'bandpass');Snd.noise(.08,.06,.16,1800,'bandpass');},
    bad:function(){Snd.sweep(150,45,0,.2,'sine',.35);Snd.noise(0,.12,.1,400,'lowpass');},
    tick:function(){Snd.noise(0,.02,.06,6000,'highpass');},
    fanfare:function(){[0,.1,.2,.3].forEach(function(t){Snd.noise(t,.05,.15,2500,'bandpass');});Snd.sweep(160,50,.4,.18,'sine',.3);},
    record:function(){[0,.07,.14,.21,.28].forEach(function(t){Snd.noise(t,.04,.14,2500,'bandpass');});Snd.noise(.4,.6,.12,5000,'highpass');Snd.sweep(170,50,.4,.2,'sine',.3);},
    chest:function(){[200,300,420].forEach(function(f,i){Snd.sweep(f,f*.6,i*.11,.12,'sine',.3);});}
  }},
  piano:{n:'Piano',ic:'🎹',d:'Notes chaudes et élégantes',lvl:17,fns:{
    ok:function(){pnote(523,0,.18,.2);pnote(659,.06,.22,.2);},
    combo:function(n){pnote(659,0,.15,.2);pnote(784,.08,.2,.2);},
    bad:function(){pnote(233,0,.35,.16);pnote(220,.02,.35,.14);},
    tick:function(){Snd.tone(1046,0,.02,'triangle',.04);},
    fanfare:function(){[523,659,784,1047].forEach(function(f,i){pnote(f,i*.1,.3,.18);});},
    record:function(){[523,587,659,784,880,1047].forEach(function(f,i){pnote(f,i*.08,.25,.18);});},
    chest:function(){pnote(523,0,.5,.16);pnote(659,0,.5,.14);pnote(784,0,.5,.14);}
  }},
  robot:{n:'Robot',ic:'🤖',d:'Bips mécaniques futuristes',badge:'m300',cond:'Badge Marathonien',fns:{
    ok:function(){Snd.tone(440,0,.05,'square',.15);Snd.tone(880,.05,.05,'square',.15);},
    combo:function(n){[440,587,740,880].forEach(function(f,i){Snd.tone(f,i*.04,.045,'square',.15);});},
    bad:function(){[110,92,110,84].forEach(function(f,i){Snd.tone(f,i*.07,.07,'square',.15);});},
    tick:function(){Snd.tone(1568,0,.02,'square',.05);},
    fanfare:function(){[330,440,554,659,880].forEach(function(f,i){Snd.tone(f,i*.07,.08,'sawtooth',.13);});},
    record:function(){Snd.sweep(300,1200,0,.3,'square',.1);Snd.sweep(1200,300,.3,.3,'square',.1);Snd.sweep(300,1600,.6,.35,'square',.12);},
    chest:function(){[300,450,600,900].forEach(function(f,i){Snd.tone(f,i*.08,.09,'square',.18);});}
  }}
};
function applySndPack(p){
  const pk=SNDPACKS[p&&p.sndPack]||SNDPACKS.classic;
  Object.entries(pk.fns).forEach(function(kv){Snd[kv[0]]=kv[1];});
}
function sndPreview(){
  Snd.init();
  Snd.ok();
  setTimeout(function(){Snd.fanfare();},380);
}

/* ---------------- Nouveaux badges ---------------- */
BADGES.push(
  {id:'fashion',n:'Stylé',ic:'🕶️',d:'Change ton avatar',c:p=>!!(p.flags&&p.flags.avatarChanged)},
  {id:'deco',n:'Décorateur',ic:'🎨',d:'Applique un thème',c:p=>!!(p.flags&&p.flags.themeChanged)},
  {id:'dj',n:'DJ',ic:'🎧',d:'Change de pack de sons',c:p=>!!(p.flags&&p.flags.sndChanged)},
  {id:'rankor',n:'Rang Or',ic:'🏆',d:'Atteins le rang Or (niv. 10)',c:p=>levelOf(p.xp).lvl>=10},
  {id:'rankdia',n:'Rang Diamant',ic:'💎',d:'Atteins le rang Diamant (niv. 30)',c:p=>levelOf(p.xp).lvl>=30}
);

/* ---------------- Styles additionnels ---------------- */
(function(){
  const st=document.createElement('style');
  st.textContent=
    '.coltabs{display:flex;gap:6px;margin:4px 0 14px}'+
    '.coltabs button{flex:1;border:2px solid var(--line);background:var(--card);color:var(--txt2);font:inherit;font-weight:900;font-size:11.5px;padding:9px 0;border-radius:13px;cursor:pointer;white-space:nowrap}'+
    '.coltabs button.on{border-color:var(--blue);color:var(--blue);background:rgba(28,176,246,.08)}'+
    '.rankcard{display:flex;align-items:center;gap:14px}'+
    '.rankcard .rbig{font-size:44px}'+
    '.rankbar{height:12px;background:var(--card2);border-radius:7px;overflow:hidden;margin-top:6px}'+
    '.rankbar>div{height:100%;background:linear-gradient(90deg,var(--blue),var(--purple));border-radius:7px;transition:width .5s}'+
    '.avgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}'+
    '.avitem{position:relative;font-size:33px;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:12px 0 6px;cursor:pointer;text-align:center;font-family:inherit}'+
    '.avitem .cnd{display:block;font-size:9px;font-weight:900;color:var(--txt3);margin-top:2px;line-height:1.15}'+
    '.avitem.sel{border-color:var(--green);background:rgba(88,204,2,.12)}'+
    '.avitem.lock{opacity:.5}'+
    '.avitem.lock .em{filter:grayscale(1) brightness(.7)}'+
    '.avitem .lk{position:absolute;top:6px;right:8px;font-size:13px}'+
    '.thgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
    '.thcard{border:2px solid var(--line);border-radius:16px;padding:12px;text-align:center;cursor:pointer;position:relative}'+
    '.thcard.sel{border-color:var(--green)}'+
    '.thcard.lock{opacity:.55}'+
    '.thdots{display:flex;justify-content:center;gap:6px;margin:8px 0 6px}'+
    '.thdots span{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.25)}'+
    '.thcard .tn{font-weight:900;font-size:14px}'+
    '.thcard .tc{font-size:10.5px;color:var(--txt3);font-weight:800;margin-top:3px}'+
    '.thcard .td{font-size:11px;color:var(--txt2);font-weight:700;margin-top:4px}'+
    '.rankchip{font-size:14px}';
  document.head.appendChild(st);
})();

/* ---------------- Écran Collection (remplace Badges) ---------------- */
let colTab='badges';
window.renderBadges=function(){renderCollection();};
function renderCollection(){
  const p=P();if(!p){renderProfiles();return;}
  const lvl=lvlNow(p),rk=rankOf(lvl),nx=nextRank(lvl);
  let pct=100,sub='Rang maximum atteint — légende absolue 👑';
  if(nx){
    const prev=rk.lvl;
    pct=Math.round((lvl-prev)/(nx.lvl-prev)*100);
    sub='Prochain rang : '+nx.ic+' '+nx.n+' au niveau '+nx.lvl;
  }
  let html='<h1>Collection</h1>'+
    '<div class="card rankcard"><div class="rbig">'+rk.ic+'</div>'+
    '<div style="flex:1"><b style="font-size:17px">Rang '+rk.n+'</b>'+
    '<div class="muted small">'+sub+'</div>'+
    '<div class="rankbar"><div style="width:'+pct+'%"></div></div>'+
    '<div class="muted small" style="margin-top:3px">Niveau '+lvl+'</div></div></div>'+
    '<div class="coltabs">'+
    '<button data-t="badges" class="'+(colTab==='badges'?'on':'')+'">🏅 Badges</button>'+
    '<button data-t="avatars" class="'+(colTab==='avatars'?'on':'')+'">🦖 Avatars</button>'+
    '<button data-t="themes" class="'+(colTab==='themes'?'on':'')+'">🎨 Thèmes</button>'+
    '<button data-t="sons" class="'+(colTab==='sons'?'on':'')+'">🔊 Sons</button>'+
    '</div>';
  if(colTab==='badges'){
    const got=BADGES.filter(b=>p.badges.includes(b.id)).length;
    html+='<div class="muted" style="margin-bottom:12px">'+got+' / '+BADGES.length+' badges débloqués</div>'+
      '<div class="bgrid">'+BADGES.map(b=>{
        const ok=p.badges.includes(b.id);
        return '<div class="bdg'+(ok?'':' locked')+'"><div class="bic">'+b.ic+'</div><div class="bn">'+b.n+'</div><div class="bd">'+b.d+'</div></div>';
      }).join('')+'</div>';
  }else if(colTab==='avatars'){
    const got=AVATARS.filter(a=>unlockedItem(p,a)).length;
    html+='<div class="muted" style="margin-bottom:12px">'+got+' / '+AVATARS.length+' avatars débloqués — gagne des niveaux et des badges pour tout ouvrir !</div>'+
      '<div class="avgrid">'+AVATARS.map(a=>{
        const un=unlockedItem(p,a);
        return '<button class="avitem'+(un?(p.avatar===a.e?' sel':''):' lock')+'" data-e="'+(un?a.e:'')+'">'+
          '<span class="em">'+a.e+'</span>'+(un?'':'<span class="lk">🔒</span>')+
          '<span class="cnd">'+(un?(p.avatar===a.e?'Actif':'')+'&nbsp;':condText(a))+'</span></button>';
      }).join('')+'</div>';
  }else if(colTab==='themes'){
    html+='<div class="muted" style="margin-bottom:12px">Change les couleurs du jeu — débloque des thèmes en progressant !</div>'+
      '<div class="thgrid">'+Object.entries(THEMES).map(([id,t])=>{
        const un=unlockedItem(p,t);
        const cur=(p.theme||'classic')===id;
        const bg=(t.vars&&t.vars['--bg'])||'#131f24';
        const c1=(t.vars&&t.vars['--card'])||'#1b2b33';
        const c2=(t.vars&&t.vars['--line'])||'#37464f';
        return '<div class="thcard'+(cur?' sel':'')+(un?'':' lock')+'" data-th="'+(un?id:'')+'">'+
          '<div style="font-size:26px">'+t.ic+'</div>'+
          '<div class="thdots"><span style="background:'+bg+'"></span><span style="background:'+c1+'"></span><span style="background:'+c2+'"></span></div>'+
          '<div class="tn">'+t.n+'</div>'+
          '<div class="tc">'+(un?(cur?'✅ Actif':'Toucher pour activer'):'🔒 '+condText(t))+'</div></div>';
      }).join('')+'</div>';
  }else{
    html+='<div class="muted" style="margin-bottom:12px">Change tous les bruitages du jeu — touche un pack pour l\'écouter et l\'activer 🎧</div>'+
      '<div class="thgrid">'+Object.entries(SNDPACKS).map(([id,pk])=>{
        const un=unlockedItem(p,pk);
        const cur=(p.sndPack||'classic')===id;
        return '<div class="thcard'+(cur?' sel':'')+(un?'':' lock')+'" data-snd="'+(un?id:'')+'">'+
          '<div style="font-size:26px">'+pk.ic+'</div>'+
          '<div class="tn" style="margin-top:6px">'+pk.n+'</div>'+
          '<div class="td">'+pk.d+'</div>'+
          '<div class="tc">'+(un?(cur?'✅ Actif · toucher pour écouter':'Toucher pour écouter'):'🔒 '+condText(pk))+'</div></div>';
      }).join('')+'</div>'+
      '<div class="muted small center" style="margin-top:10px">'+(DB.sound?'':'⚠️ Le son est coupé — réactive-le avec 🔇 sur l\'accueil.')+'</div>';
  }
  $('#scr-badges').innerHTML=html;
  $$('.coltabs button').forEach(b=>b.addEventListener('click',()=>{colTab=b.dataset.t;renderCollection();}));
  $$('.avitem').forEach(b=>b.addEventListener('click',()=>{
    const e=b.dataset.e;
    if(!e){Snd.init();Snd.bad();toast('🔒 Pas encore débloqué — continue à jouer !',1600);return;}
    p.avatar=e;p.flags=p.flags||{};p.flags.avatarChanged=true;save();
    Snd.init();Snd.ok();
    const nb=checkBadges(p);save();
    nb.forEach((bg,i)=>setTimeout(()=>toast(bg.ic+' Nouveau badge : <b>'+bg.n+'</b>'),600+i*1500));
    renderCollection();
  }));
  $$('.thcard[data-th]').forEach(c=>c.addEventListener('click',()=>{
    const id=c.dataset.th;
    if(!id){Snd.init();Snd.bad();toast('🔒 Pas encore débloqué — continue à jouer !',1600);return;}
    p.theme=id;p.flags=p.flags||{};p.flags.themeChanged=true;save();
    applyTheme(p);
    Snd.init();Snd.chest();confettiRain(30);
    const nb=checkBadges(p);save();
    nb.forEach((bg,i)=>setTimeout(()=>toast(bg.ic+' Nouveau badge : <b>'+bg.n+'</b>'),600+i*1500));
    renderCollection();
  }));
  $$('.thcard[data-snd]').forEach(c=>c.addEventListener('click',()=>{
    const id=c.dataset.snd;
    if(!id){Snd.init();Snd.bad();toast('🔒 Pas encore débloqué — continue à jouer !',1600);return;}
    const first=(p.sndPack||'classic')!==id;
    p.sndPack=id;p.flags=p.flags||{};p.flags.sndChanged=true;save();
    applySndPack(p);
    sndPreview();
    if(first){
      const nb=checkBadges(p);save();
      nb.forEach((bg,i)=>setTimeout(()=>toast(bg.ic+' Nouveau badge : <b>'+bg.n+'</b>'),900+i*1500));
      renderCollection();
    }
  }));
  show('badges',true);
}

/* ---------------- Sélecteur d'avatar (accueil) avec déblocages ---------------- */
window.avatarPicker=function(){
  const p=P();
  openModal('<h2 style="margin-top:0">Choisis ton avatar</h2><div class="avgrid" style="margin:14px 0">'+
    AVATARS.map(a=>{
      const un=unlockedItem(p,a);
      return '<button class="avitem'+(un?(p.avatar===a.e?' sel':''):' lock')+'" data-e="'+(un?a.e:'')+'">'+
        '<span class="em">'+a.e+'</span>'+(un?'':'<span class="lk">🔒</span>')+
        '<span class="cnd">'+(un?'&nbsp;':condText(a))+'</span></button>';
    }).join('')+'</div>'+
    '<div class="muted small center">Gagne des niveaux et des badges pour débloquer les autres !</div>');
  $$('#modal .avitem').forEach(b=>b.addEventListener('click',()=>{
    const e=b.dataset.e;
    if(!e){Snd.init();Snd.bad();return;}
    p.avatar=e;p.flags=p.flags||{};p.flags.avatarChanged=true;save();
    const nb=checkBadges(p);save();
    closeModal();renderHome();
    nb.forEach((bg,i)=>setTimeout(()=>toast(bg.ic+' Nouveau badge : <b>'+bg.n+'</b>'),600+i*1500));
  }));
};

/* ---------------- Habillage des écrans existants ---------------- */
const _origRenderHome=window.renderHome;
window.renderHome=function(){
  const p=P();
  if(p){applyTheme(p);applySndPack(p);}
  _origRenderHome();
  if(p){
    const rk=rankOf(lvlNow(p));
    const pill=document.querySelector('#scr-home .lvl-pill');
    if(pill)pill.innerHTML='<span class="rankchip">'+rk.ic+'</span> Niv. '+lvlNow(p)+' · '+rk.n;
  }
};
const _origRenderProfiles=window.renderProfiles;
window.renderProfiles=function(){
  applyTheme(null);applySndPack(null);
  _origRenderProfiles();
  Object.entries(DB.profiles).forEach(([id,p])=>{
    const el=document.querySelector('.pcard[data-p="'+id+'"] .pname');
    if(el){const rk=rankOf(levelOf(p.xp).lvl);el.innerHTML=esc(p.name)+' <span class="rankchip">'+rk.ic+'</span>';}
  });
};
const _origRenderFamily=window.renderFamily;
window.renderFamily=function(){
  _origRenderFamily();
  const els=document.querySelectorAll('#scr-family .vs-p .n');
  [['benjamin',0],['nael',1]].forEach(([id,i])=>{
    const p=DB.profiles[id];
    if(els[i]&&p)els[i].insertAdjacentHTML('beforeend',' <span class="rankchip">'+rankOf(levelOf(p.xp).lvl).ic+'</span>');
  });
};

/* ---------------- Onglet renommé + thème/sons au démarrage ---------------- */
(function(){
  const navB=document.querySelector('#nav button[data-nav="badges"]');
  if(navB)navB.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent='Collection';});
  applyTheme(App.pid?P():null);
  applySndPack(App.pid?P():null);
  if(App.screen==='profiles')window.renderProfiles();
})();
