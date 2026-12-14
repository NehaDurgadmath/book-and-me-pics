(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var CFG=window.BAM||{};
var BOOKS=window.BOOKS=[];
var TAGS=window.TAGS||[],BT=window.BOOK_TAGS||{},TR=window.STICKERS||[];
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var read=store.get('bam.read',[]),pos=store.get('bam.pos',{}),posk=store.get('bam.posk',{}),bms=store.get('bam.bm',[]),fsKey=store.get('bam.fs','m'),theme=store.get('bam.theme','cozy'),mus=store.get('bam.mus',{i:0,v:.7,s:0,r:0});
var tag='All',cur=null,pf=null,curPages=[],curTotal=0,openTok=0;
var FS={s:.88,m:1,l:1.25};
var THEMES=[{id:'cozy',name:'Cozy light',meta:'#faf7ee'},{id:'white',name:'White light',meta:'#ffffff'},{id:'gold',name:'Gold light',meta:'#f7e6b5'},{id:'night',name:'Night light',meta:'#1b1e2e'},{id:'day',name:'Daylight',meta:'#e4f2fb'}];

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function inl(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])\*(.+?)\*(?=[\s).,;:!?]|$)/g,'$1<i>$2</i>')}
function norm(s){return String(s).toLowerCase().replace(/[’'`]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim()}
function byId(id){for(var i=0;i<BOOKS.length;i++)if(BOOKS[i].id===id)return BOOKS[i];return null}
function isRead(id){return read.indexOf(id)>-1}
function tagsOf(b){return b.tags&&b.tags.length?b.tags:[b.cat||'Motivational']}
function assignTags(){BOOKS.forEach(function(b){b.tags=BT[b.id]||(b.cat?[b.cat]:['Motivational'])})}
function tsize(t,max,min){var n=t.length;return Math.max(min,Math.min(max,max-(n-10)*.38))}
function picsOf(b){if(CFG.art==='generated')return [];var a=[];for(var i=0;i<(b.pics||0);i++)a.push('img/'+b.id+(i?'-'+(i+1):'')+'.jpg');return a}

/* ---------- little message at the bottom ---------- */
var toastT;
function toast(msg,ms){var t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on')},ms||2200)}

/* ---------- lights: the pull cord ---------- */
function applyTheme(id,save){
  if(!THEMES.some(function(t){return t.id===id}))id='cozy';
  theme=id;document.documentElement.setAttribute('data-theme',id);
  var m=$('meta[name=theme-color]');if(m)m.setAttribute('content',THEMES.filter(function(t){return t.id===id})[0].meta);
  if(save)store.set('bam.theme',id);
}
function changeLight(){
  var i=0;THEMES.forEach(function(t,k){if(t.id===theme)i=k});
  var n=THEMES[(i+1)%THEMES.length];applyTheme(n.id,true);
  var g=$('#glow');g.classList.remove('flash');void g.offsetWidth;g.classList.add('flash');
  var tip=$('#cordtip');tip.textContent=n.name+' ✦';tip.classList.add('on');clearTimeout(changeLight.t);changeLight.t=setTimeout(function(){tip.classList.remove('on')},1500);
  setTimeout(function(){if(cur)setTimeout(fitLive,80)},60);
}
(function cord(){
  var c=$('#cord'),bead=$('#bead'),BASE=46,MAXL=106,len=BASE,vy=0,raf=0,dragging=false,y0=0,t0=0,moved=0;
  function setLen(v){len=v;c.style.setProperty('--len',v.toFixed(1)+'px')}
  function spring(){cancelAnimationFrame(raf);(function step(){vy+=(BASE-len)*.2;vy*=.8;setLen(len+vy);if(Math.abs(vy)<.06&&Math.abs(len-BASE)<.25){setLen(BASE);return}raf=requestAnimationFrame(step)})()}
  bead.addEventListener('pointerdown',function(e){dragging=true;moved=0;y0=e.clientY;t0=Date.now();cancelAnimationFrame(raf);c.classList.add('drag');try{bead.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
  bead.addEventListener('pointermove',function(e){if(!dragging)return;var d=e.clientY-y0;moved=Math.max(moved,Math.abs(d));setLen(BASE+(d>0?Math.min(d*.75,MAXL-BASE):0))});
  function end(){if(!dragging)return;dragging=false;c.classList.remove('drag');var pulled=len-BASE,tap=moved<6&&Date.now()-t0<450;if(pulled>20||tap)changeLight();if(tap)setLen(BASE+24);vy=0;spring()}
  bead.addEventListener('pointerup',end);bead.addEventListener('pointercancel',end);
  bead.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();changeLight();setLen(BASE+24);vy=0;spring()}});
})();

/* ---------- page text: split into blocks so big letters can use more pages ---------- */
var LABEL={EX:'Example',TRY:'Try this',KEY:'Remember',SCI:'What science says'};
function parsePage(src){
  var blocks=[],list=null,para=[],kick='',h='';
  function flush(){if(para.length){blocks.push({html:'<p>'+inl(para.join(' '))+'</p>'});para=[]}if(list){blocks.push({html:'<ul>'+list.map(function(x){return '<li>'+inl(x)+'</li>'}).join('')+'</ul>'});list=null}}
  src.trim().split('\n').forEach(function(L){
    L=L.trim();
    if(!L){flush();return}
    if(L.indexOf('@ ')===0){kick=L.slice(2);return}
    if(L.indexOf('# ')===0){h=L.slice(2);return}
    var m=L.match(/^(EX|TRY|KEY|SCI):\s*(.*)$/);
    if(m){flush();blocks.push({html:'<div class="co co-'+m[1].toLowerCase()+'"><span>'+LABEL[m[1]]+'</span>'+inl(m[2])+'</div>'});return}
    if(L.indexOf('- ')===0){if(para.length)flush();(list=list||[]).push(L.slice(2));return}
    if(list)flush();
    para.push(L);
  });
  flush();
  return {kick:kick,h:h,blocks:blocks};
}
function pageHTML(s){return '<div class="in" data-fit="1">'+(s.kick?'<div class="kick">'+esc(s.kick)+'</div>':'')+(s.h?'<h2>'+esc(s.h)+'</h2>':'')+s.blocks.map(function(b){return b.html}).join('')+'</div>'}
function mk(inner){var d=document.createElement('div');d.className='pg';d.innerHTML=inner;return d}
var SB=null;
function sandbox(){if(SB)return SB;SB=document.createElement('div');SB.style.cssText='position:fixed;left:0;top:0;width:420px;height:588px;visibility:hidden;pointer-events:none;z-index:-1';document.body.appendChild(SB);return SB}
function dropSandbox(){if(SB&&SB.parentNode)SB.parentNode.removeChild(SB);SB=null}
function fitsAt(spec,k){
  var sb=sandbox(),pg=mk(pageHTML(spec));sb.appendChild(pg);var inn=pg.querySelector('.in');inn.style.setProperty('--k',k);
  var fits=inn.scrollHeight<=inn.clientHeight+1,last=inn.lastElementChild,h=last?last.offsetTop+last.offsetHeight:0;
  sb.removeChild(pg);return {fits:fits,h:h};
}
function splitPage(p,fs){
  var whole={kick:p.kick,h:p.h,blocks:p.blocks};
  if(fs<=1.001)return [whole];
  if(fitsAt(whole,.92).fits)return [whole];
  var more=(p.kick||'')+' · continued',chunks=[],c={kick:p.kick,h:p.h,blocks:[]};
  p.blocks.forEach(function(b){
    var t={kick:c.kick,h:c.h,blocks:c.blocks.concat([b])};
    if(c.blocks.length&&!fitsAt(t,1).fits){chunks.push(c);c={kick:more,h:'',blocks:[b]}}else c=t;
  });
  chunks.push(c);
  if(chunks.length===2){
    var bl=p.blocks,best=null;
    for(var s=1;s<bl.length;s++){
      var a={kick:p.kick,h:p.h,blocks:bl.slice(0,s)},d={kick:more,h:'',blocks:bl.slice(s)},ra=fitsAt(a,1),rd=fitsAt(d,1);
      if(ra.fits&&rd.fits){var diff=Math.abs(ra.h-rd.h);if(!best||diff<best.diff)best={diff:diff,a:a,d:d}}
    }
    if(best)chunks=[best.a,best.d];
  }
  return chunks;
}
function coverPage(b,back){
  var d=document.createElement('div');d.className='pg';d.setAttribute('data-density','hard');d.setAttribute('data-sp','c');
  if(!back)d.innerHTML='<div class="cv" style="--c:'+b.color+';--ts:'+tsize(b.title,15,8)+'"><div class="lab">Book and me</div><h1>'+esc(b.title)+'</h1><div class="au">'+esc(b.author)+'</div><div class="bt">about '+(b.mins||10)+' minutes</div></div>';
  else d.innerHTML='<div class="cv back" style="--c:'+b.color+'"><h1>The end</h1><div class="au">Come back tomorrow for another one. &#9825;</div><div class="bt">Book and me</div></div>';
  return d;
}
function buildPages(b){
  var els=[],fs=FS[fsKey]||1;
  els.push(coverPage(b,false));
  function add(d,sp,sj,lab){d.setAttribute('data-sp',sp);d.setAttribute('data-sj',sj||0);d.setAttribute('data-lab',lab||'');els.push(d)}
  if(CFG.art==='generated'&&window.makeArt)add(mk('<div class="picpg"><div class="artcard">'+window.makeArt(b)+'</div></div>'),'pic0',0,'Picture page');
  else picsOf(b).forEach(function(src,i){add(mk('<div class="picpg"><img src="'+src+'" alt="Picture summary of '+esc(b.title)+'" draggable="false"></div>'),'pic'+i,0,'Picture page')});
  (b.pages||[]).forEach(function(src,i){
    var p=parsePage(src);
    splitPage(p,fs).forEach(function(spec,j){add(mk(pageHTML(spec)),'t'+i,j,p.h||p.kick||('Page '+(i+1)))});
  });
  add(mk('<div class="in" data-fit="0"><div class="kick">Your page</div><h2>My notes</h2><p>What will I do today because of this book?</p></div><div class="ruled"></div>'),'notes',0,'My notes');
  if((els.length+1)%2)add(mk('<div class="orn">&middot; &middot; &middot;</div>'),'orn',0,'');
  els.push(coverPage(b,true));
  var n=els.length;
  els.forEach(function(d,i){
    if(i>0&&i<n-1){
      d.setAttribute('data-side',i%2?'left':'right');
      var f=document.createElement('div');f.className='ft';f.textContent=i;d.appendChild(f);
      var r=document.createElement('i');r.className='bmk';d.appendChild(r);
    }
  });
  return els;
}
function fitOffscreen(pages){
  var sb=sandbox();
  pages.forEach(function(pg){
    var inn=pg.querySelector('.in[data-fit="1"]');if(!inn)return;
    sb.appendChild(pg);inn.style.setProperty('--k','1');
    var k=1,g=0;
    while(inn.scrollHeight>inn.clientHeight+1&&k>.5&&g++<20){k-=.03;inn.style.setProperty('--k',k.toFixed(2))}
    if(k<1)inn.style.setProperty('--k',(k-.02).toFixed(2));
    sb.removeChild(pg);
  });
  dropSandbox();
}
function fitLive(){
  $$('#book .in[data-fit="1"]').forEach(function(el){
    if(!el.offsetHeight)return;
    var k=parseFloat(el.style.getPropertyValue('--k'))||1,g=0;
    while(el.scrollHeight>el.clientHeight+1&&k>.5&&g++<12){k-=.03;el.style.setProperty('--k',k.toFixed(2))}
  });
}
function fontsOk(){
  try{return Promise.all([document.fonts.load('400 16px Literata'),document.fonts.load('600 16px Literata'),document.fonts.load('italic 400 16px Literata'),document.fonts.load('700 16px Gaegu'),document.fonts.load('400 16px Gaegu')]).catch(function(){})}catch(e){return Promise.resolve()}
}

/* ---------- shelf ---------- */
function coverBtn(b){
  return '<button class="bk'+(isRead(b.id)?' read':'')+'" data-id="'+b.id+'" style="--c:'+b.color+';--ts:'+tsize(b.title,17,9.5)+'" aria-label="'+esc(b.title)+' by '+esc(b.author)+'"><span class="t">'+esc(b.title)+'</span><span class="a">'+esc(b.author)+'</span><i class="rb">&#10003;</i></button>';
}
function nextPick(){
  var inprog=BOOKS.filter(function(b){return !isRead(b.id)&&(posk[b.id]||pos[b.id]>0)})[0];
  return inprog||BOOKS.filter(function(b){return !isRead(b.id)})[0]||null;
}
function countTag(t){return BOOKS.filter(function(b){return tagsOf(b).indexOf(t)>-1}).length}
function renderShelf(){
  assignTags();
  var total=BOOKS.length,rd=BOOKS.filter(function(b){return isRead(b.id)}).length;
  $('#progtxt').textContent=rd+' of '+total+' read';
  $('#progbar').style.width=(total?rd/total*100:0)+'%';
  var p=nextPick(),t=$('#today');
  if(p){
    var started=!!(posk[p.id]||pos[p.id]>0);
    t.innerHTML='<div class="today">'+coverBtn(p)+'<div><div class="lbl">'+(started?'Keep reading':"Today's book")+'</div><h2>'+esc(p.title)+'</h2><p class="by">'+esc(p.author)+' &middot; about '+(p.mins||10)+' minutes</p><button class="go" data-id="'+p.id+'">'+(started?'Continue':'Open this book')+'</button></div></div>';
  }else t.innerHTML=total?'<div class="today"><div><div class="lbl">All done</div><h2>You read every book. Proud of you.</h2></div></div>':'';
  $('#chips').innerHTML=chipsHTML('tag',tag);
  var list=BOOKS.filter(function(b){return tag==='All'||tagsOf(b).indexOf(tag)>-1});
  var w=Math.min(window.innerWidth,1100)-52,cols=Math.max(2,Math.floor(w/168)),h='';
  if(!list.length)h='<div class="empty">'+(tag==='Mystery & suspense'?'No mystery or suspense books yet. They are coming soon!':'No books here yet.')+'</div>';
  for(var i=0;i<list.length;i+=cols){
    var row=list.slice(i,i+cols),fill=cols-row.length;
    h+='<div class="shelf"><div class="row">'+row.map(coverBtn).join('')+new Array(fill+1).join('<span class="gap"></span>')+'</div><div class="plank"></div></div>';
  }
  $('#shelves').innerHTML=h;
}
function chipsHTML(kind,active,extra){
  var h=(extra||'')+'<button class="chip'+(active==='All'?' on':'')+'" data-'+kind+'="All">All books</button>';
  TAGS.forEach(function(g){var n=countTag(g);h+='<button class="chip'+(active===g?' on':'')+'" data-'+kind+'="'+esc(g)+'">'+esc(g)+(n?'':'<small>soon</small>')+'</button>'});
  return h;
}

/* ---------- bookmarks and read marks ---------- */
function hasBm(id,sp){for(var i=0;i<bms.length;i++)if(bms[i].id===id&&bms[i].sp===sp)return true;return false}
function refreshMarks(){
  if(!cur)return;
  curPages.forEach(function(p){p.classList.toggle('marked',hasBm(cur.id,p.getAttribute('data-sp')))});
  var b=$('#bmbtn'),i=pf?pf.getCurrentPageIndex():0,pg=curPages[i],ok=pg&&/^(t|pic|notes)/.test(pg.getAttribute('data-sp')||'');
  b.classList.toggle('on',!!(ok&&hasBm(cur.id,pg.getAttribute('data-sp'))));
  b.setAttribute('aria-pressed',b.classList.contains('on')?'true':'false');
}
function toggleBookmark(){
  if(!cur||!pf)return;
  var i=pf.getCurrentPageIndex(),pg=curPages[i];
  if(!pg||!/^(t|pic|notes)/.test(pg.getAttribute('data-sp')||'')){toast('Open the book first, then add a bookmark');return}
  var sp=pg.getAttribute('data-sp'),lab=pg.getAttribute('data-lab')||'';
  if(hasBm(cur.id,sp)){bms=bms.filter(function(x){return !(x.id===cur.id&&x.sp===sp)});toast('Bookmark removed')}
  else{bms.push({id:cur.id,sp:sp,lab:lab,t:Date.now()});toast('Bookmark added ♥')}
  store.set('bam.bm',bms);refreshMarks();
}
function syncRead(){
  var r=cur&&isRead(cur.id),b=$('#readbtn');
  b.innerHTML=r?'<span>Read ✓</span>':'<span class="l1">Mark as read</span><span class="l2">Mark read</span>';
  b.classList.toggle('done',!!r);if(r)b.classList.remove('pulse');
  b.setAttribute('aria-pressed',r?'true':'false');
}
function toggleRead(){
  if(!cur)return;var i=read.indexOf(cur.id);
  if(i>-1){read.splice(i,1);toast('Unmarked. Back to not read.')}else{read.push(cur.id);toast('Marked as read ✓ well done!')}
  store.set('bam.read',read);syncRead();
}

/* ---------- reader ---------- */
function shiftFor(i,total){
  var host=$('#book');if(!pf)return;
  var land=pf.getOrientation()==='landscape',r=pf.getBoundsRect(),d=0;
  if(land&&r){if(i===0)d=-r.pageWidth/2;else if(i>=total-1)d=r.pageWidth/2}
  host.style.transform=d?'translateX('+d+'px)':'none';
}
function idxOfSp(pages,sp,sj){
  var first=-1;
  for(var i=0;i<pages.length;i++){if(pages[i].getAttribute('data-sp')===sp){if(first<0)first=i;if(+pages[i].getAttribute('data-sj')===(sj||0))return i}}
  return first;
}
function openBook(b,o){
  o=o||{};cur=b;
  $('#rtitle').textContent=b.title;
  if(!o.keep){show('reader');$('#reader').classList.remove('fadein');void $('#reader').offsetWidth;$('#reader').classList.add('fadein')}
  var host=$('#book');host.innerHTML='';host.style.transform='none';
  if(pf){try{pf.destroy()}catch(e){}pf=null}
  var tok=++openTok;
  syncRead();
  fontsOk().then(function(){requestAnimationFrame(function(){requestAnimationFrame(function(){if(tok===openTok)go()})})});
  function go(){
    var pages=curPages=buildPages(b),total=curTotal=pages.length,start=-1;
    fitOffscreen(pages);
    if(o.sp!=null)start=idxOfSp(pages,o.sp,o.sj);
    else if(posk[b.id]){var a=String(posk[b.id]).split(':');start=idxOfSp(pages,a[0],+a[1]||0)}
    else start=Math.min(pos[b.id]||0,total-1);
    if(start<0)start=0;
    host.innerHTML='';var el=document.createElement('div');el.style.cssText='width:100%;height:100%';host.appendChild(el);
    pages.forEach(function(p){el.appendChild(p)});
    pf=new St.PageFlip(el,{width:420,height:588,size:'stretch',minWidth:420,maxWidth:700,minHeight:588,maxHeight:980,maxShadowOpacity:.5,showCover:true,mobileScrollSupport:false,flippingTime:900,usePortrait:true,startPage:start,drawShadow:true,swipeDistance:24,autoSize:true,showPageCorners:true});
    pf.loadFromHTML(pages);
    el.style.minHeight='0';el.style.minWidth='0';
    try{pf.update()}catch(e){}
    pf.on('flip',function(e){onPage(e.data,total);shiftFor(e.data,total);setTimeout(fitLive,60)});
    pf.on('changeState',function(e){if(e.data==='flipping'||e.data==='user_fold'){var c=pf.getCurrentPageIndex();if(c===0||c>=total-1)host.style.transform='none'}});
    pf.on('init',function(){fitLive();onPage(start,total);shiftFor(start,total);refreshMarks()});
    pf.on('changeOrientation',function(){setTimeout(fitLive,50);setTimeout(function(){shiftFor(pf.getCurrentPageIndex(),total)},60)});
    setTimeout(fitLive,120);
    refreshMarks();
  }
}
function onPage(i,total){
  if(!cur)return;
  var inner=total-2,land=pf&&pf.getOrientation&&pf.getOrientation()==='landscape',pg=curPages[i];
  pos[cur.id]=i;store.set('bam.pos',pos);
  if(pg&&pg.getAttribute('data-sp')&&!/^(c|orn)$/.test(pg.getAttribute('data-sp'))){posk[cur.id]=pg.getAttribute('data-sp')+':'+(pg.getAttribute('data-sj')||0);store.set('bam.posk',posk)}
  var t;
  if(i<=0)t='Tap › or swipe to open';
  else if(i>=total-1)t='The end';
  else{var a=i,z=land&&i+1<total-1?i+1:i;t=a===z?'Page '+a+' of '+inner:'Pages '+a+'–'+z+' of '+inner}
  $('#pgno').textContent=t;
  $('#prev').disabled=i<=0;$('#next').disabled=i>=total-1;
  $('#zoom').hidden=!(cur.pics&&CFG.art!=='generated'&&i>=1&&i<=cur.pics);
  $('#readbtn').classList.toggle('pulse',!isRead(cur.id)&&i>=total-3);
  refreshMarks();
}
function goToSp(sp){
  var i=idxOfSp(curPages,sp,0);if(i<0||!pf)return;
  try{pf.turnToPage(i)}catch(e){}
  setTimeout(function(){var c=pf.getCurrentPageIndex();onPage(c,curTotal);shiftFor(c,curTotal);fitLive()},120);
}
function closeLb(){$('#lb').classList.remove('on');$('#lbs').classList.remove('zoom')}
$('#zoom').addEventListener('click',function(){
  if(!cur)return;var s=$('#lbs');s.classList.remove('zoom');
  s.innerHTML=picsOf(cur).map(function(p){return '<img src="'+p+'" alt="Picture summary of '+esc(cur.title)+'">'}).join('');
  $('#lb').classList.add('on');
});
$('#lbs').addEventListener('click',function(e){if(e.target.tagName==='IMG')this.classList.toggle('zoom')});
$('#lbx').addEventListener('click',closeLb);
$('#prev').addEventListener('click',function(){pf&&pf.flipPrev()});
$('#next').addEventListener('click',function(){pf&&pf.flipNext()});
$('#back').addEventListener('click',function(){location.hash='shelf'});
$('#readbtn').addEventListener('click',toggleRead);
$('#bmbtn').addEventListener('click',toggleBookmark);
window.addEventListener('resize',function(){if($('#reader').classList.contains('on'))setTimeout(fitLive,250)});

/* ---------- sheets: text size and music ---------- */
var sheet=$('#sheet'),sheetKind='';
function openSheet(kind){sheetKind=kind;sheet.classList.add('on');renderSheet()}
function closeSheet(){sheet.classList.remove('on');sheet.innerHTML='';sheetKind=''}
function sheetOpen(){return sheet.classList.contains('on')}
function renderSheet(){
  var body='';
  if(sheetKind==='font'){
    body='<h3>Text size</h3><p class="sub">Pick what feels nice for your eyes.</p><div class="sizes">'
      +[['s','Small',15],['m','Medium',20],['l','Big',27]].map(function(x){return '<button class="size'+(fsKey===x[0]?' on':'')+'" data-fs="'+x[0]+'" aria-pressed="'+(fsKey===x[0])+'"><b style="font-size:'+x[2]+'px">Aa</b><small>'+x[1]+'</small></button>'}).join('')
      +'</div><p class="demo" style="font-size:'+(16*FS[fsKey])+'px">Small steps, every single day, become big changes.</p><p class="hint">Big letters use more pages, so the book gets longer. Your place and bookmarks stay safe.</p>';
  }else if(sheetKind==='music'){
    body='<h3>Music box</h3><p class="sub">Tap a sticker to play. Music keeps going while you read.</p>'
      +'<div class="np"><span class="stk" id="npstk"></span><div><b id="npn"></b><small id="npby"></small></div></div>'
      +'<div class="seek"><span id="tcur">0:00</span><input type="range" id="seek" min="0" max="1000" value="0" aria-label="Song position"><span id="tlen">0:00</span></div>'
      +'<div class="ctl"><button data-m="prev" aria-label="Previous song"><svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg></button><button class="big" data-m="play" id="playbtn" aria-label="Play or pause"></button><button data-m="next" aria-label="Next song"><svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg></button></div>'
      +'<div class="ctl"><button class="tg" data-m="shuf" id="shufbtn" aria-pressed="false">Shuffle</button><button class="tg" data-m="rep" id="repbtn" aria-pressed="false">Repeat one</button></div>'
      +'<div class="vol"><span>Volume</span><input type="range" id="vol" min="0" max="100" value="70" aria-label="Volume"></div>'
      +'<div class="tracks" id="tracks">'+TR.map(function(t,i){return '<button class="trk" data-t="'+i+'" aria-label="Play '+esc(t.name)+'">'+stkHTML(t)+'<span class="n">'+esc(t.name)+'</span></button>'}).join('')+'</div>'
      +'<p class="credits">Free-to-use music by '+TR.map(function(t){return t.by}).filter(function(v,i,a){return v&&a.indexOf(v)===i}).join(', ')+'.</p>';
  }
  sheet.innerHTML='<div class="card" role="dialog" aria-modal="true"><button class="x" data-act="sheetx" aria-label="Close">&times;</button>'+body+'</div>';
  if(sheetKind==='music')updMusicUI(true);
}
sheet.addEventListener('click',function(e){
  if(e.target===sheet){closeSheet();return}
  var f=e.target.closest('[data-fs]');
  if(f){
    var old=fsKey;fsKey=f.getAttribute('data-fs');store.set('bam.fs',fsKey);document.documentElement.style.setProperty('--fs',FS[fsKey]);
    renderSheet();
    if(old!==fsKey&&cur&&$('#reader').classList.contains('on')){
      var pg=curPages[pf?pf.getCurrentPageIndex():0],sp=pg?pg.getAttribute('data-sp'):null,sj=pg?+pg.getAttribute('data-sj'):0;
      openBook(cur,{keep:true,sp:/^(c|orn)$/.test(sp||'c')?null:sp,sj:sj});
    }
    return;
  }
  var t=e.target.closest('[data-t]');if(t){setTrack(+t.getAttribute('data-t'),true);return}
  var m=e.target.closest('[data-m]');if(m){var k=m.getAttribute('data-m');if(k==='play')togglePlay();else if(k==='next')nextT();else if(k==='prev')prevT();else if(k==='shuf'){mus.s=mus.s?0:1;saveMus();updMusicUI()}else if(k==='rep'){mus.r=mus.r?0:1;saveMus();updMusicUI()}return}
  if(e.target.closest('[data-act=sheetx]'))closeSheet();
});
sheet.addEventListener('input',function(e){
  if(e.target.id==='vol'){aud.volume=e.target.value/100;mus.v=aud.volume;saveMus()}
  else if(e.target.id==='seek'){if(isFinite(aud.duration)&&aud.duration>0)aud.currentTime=e.target.value/1000*aud.duration}
});

/* ---------- music ---------- */
var aud=$('#aud'),ti=Math.min(Math.max(0,mus.i|0),Math.max(0,TR.length-1)),loaded=false;
aud.volume=typeof mus.v==='number'?Math.min(1,Math.max(0,mus.v)):.7;
function stkHTML(t){return '<span class="stk"><svg viewBox="0 0 64 64" aria-hidden="true">'+t.svg+'</svg></span>'}
function saveMus(){mus.i=ti;store.set('bam.mus',mus)}
function setTrack(i,play){
  ti=i;var t=TR[i];if(!t)return;
  aud.src=t.file;loaded=true;saveMus();
  try{if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:t.name,artist:t.by||'Book and me'})}}catch(e){}
  updMusicUI();if(play)doPlay();
}
function why(err){
  var t=TR[ti];if(!t)return;
  fetch(t.file,{method:'HEAD',cache:'no-store'}).then(function(r){
    var m=r.ok?'This browser could not play it ('+((err&&err.name)||'error')+')':'Song file not found ('+r.status+'): '+t.file;
    showMusErr(m);
  }).catch(function(){showMusErr('Could not reach the song. Check your internet.')});
}
function showMusErr(m){toast(m,5000);var e=$('#npby');if(e&&sheetOpen()&&sheetKind==='music')e.textContent='\u26a0 '+m}
function doPlay(){
  var p=aud.play();
  if(p&&p.catch)p.catch(function(err){
    if(err&&err.name==='AbortError')return;
    if(err&&err.name==='NotAllowedError'){toast('Tap the big play button once more \u266a');return}
    if(!aud.error)why(err);
  });
}
function togglePlay(){if(!loaded){setTrack(ti,true);return}if(aud.paused)doPlay();else aud.pause()}
function nextT(){var n;if(mus.s&&TR.length>1){do{n=Math.floor(Math.random()*TR.length)}while(n===ti)}else n=(ti+1)%TR.length;setTrack(n,true)}
function prevT(){if(loaded&&aud.currentTime>4){aud.currentTime=0;return}setTrack((ti-1+TR.length)%TR.length,true)}
function fmt(s){if(!isFinite(s))return '0:00';s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function updMusicUI(full){
  var t=TR[ti];if(!t)return;
  document.body.classList.toggle('music-on',!aud.paused&&loaded);
  $$('.musicb .mini').forEach(function(m){m.innerHTML='<svg viewBox="0 0 64 64">'+t.svg+'</svg>'});
  if(!sheetOpen()||sheetKind!=='music')return;
  var np=$('#npstk');np.innerHTML='<svg viewBox="0 0 64 64">'+t.svg+'</svg>';
  $('#npn').textContent=t.name;$('#npby').textContent=t.by?'by '+t.by:'';
  $('#playbtn').innerHTML=(!aud.paused&&loaded)?'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>';
  $$('.trk').forEach(function(b,i){b.classList.toggle('cur',i===ti)});
  $('#shufbtn').classList.toggle('on',!!mus.s);$('#shufbtn').setAttribute('aria-pressed',mus.s?'true':'false');
  $('#repbtn').classList.toggle('on',!!mus.r);$('#repbtn').setAttribute('aria-pressed',mus.r?'true':'false');
  if(full)$('#vol').value=Math.round(aud.volume*100);
  updTime();
}
function updTime(){
  if(!sheetOpen()||sheetKind!=='music')return;
  var sk=$('#seek');if(!sk)return;
  $('#tcur').textContent=fmt(aud.currentTime);$('#tlen').textContent=fmt(aud.duration);
  if(document.activeElement!==sk&&isFinite(aud.duration)&&aud.duration>0)sk.value=Math.round(aud.currentTime/aud.duration*1000);
}
aud.addEventListener('play',function(){updMusicUI()});aud.addEventListener('pause',function(){updMusicUI()});
aud.addEventListener('timeupdate',updTime);aud.addEventListener('loadedmetadata',updTime);
aud.addEventListener('ended',function(){if(mus.r){aud.currentTime=0;doPlay()}else nextT()});
aud.addEventListener('error',function(){if(loaded)why(aud.error)});
try{if('mediaSession' in navigator){var ms=navigator.mediaSession;ms.setActionHandler('play',function(){doPlay()});ms.setActionHandler('pause',function(){aud.pause()});ms.setActionHandler('nexttrack',nextT);ms.setActionHandler('previoustrack',prevT)}}catch(e){}

/* ---------- mail: search page ---------- */
var mail=$('#mail'),mq=$('#q'),mtag='All',mmode='';
function openMail(){
  if(mail.classList.contains('on'))return;
  mail.classList.remove('closing');mail.classList.add('on');mail.setAttribute('aria-hidden','false');
  mq.value='';mtag='All';mmode='';renderMail();
  try{mq.focus({preventScroll:true})}catch(e){}
}
function closeMail(){
  if(!mail.classList.contains('on'))return;
  mail.classList.add('closing');mq.blur();
  setTimeout(function(){mail.classList.remove('on','closing');mail.setAttribute('aria-hidden','true')},240);
}
function match(b,words){var hay=norm(b.title+' '+b.author+' '+tagsOf(b).join(' '));return words.every(function(w){return hay.indexOf(w)>-1})}
function renderMail(){
  var special='<button class="chip'+(mmode==='bm'?' on':'')+'" data-mm="bm">&#128278; Bookmarks</button><button class="chip'+(mmode==='fin'?' on':'')+'" data-mm="fin">&#10003; Finished</button>';
  $('#mchips').innerHTML=chipsHTML('mt',mmode?'':mtag,special);
  var words=norm(mq.value).split(' ').filter(Boolean),h='';
  if(mmode==='bm'){
    var items=bms.filter(function(x){var b=byId(x.id);return b&&(!words.length||match(b,words))}).sort(function(a,b){return b.t-a.t});
    h=items.length?'<div class="cnt">'+items.length+' bookmark'+(items.length>1?'s':'')+'</div><div class="list">'+items.map(function(x){var b=byId(x.id);return '<div class="res" role="button" tabindex="0" data-open="'+b.id+'" data-sp="'+x.sp+'"><span class="mc" style="--c:'+b.color+'"></span><span class="tx"><b>'+esc(b.title)+'</b><small>'+esc(x.lab||'A page you saved')+'</small></span><button class="rm" data-rm="'+b.id+'|'+x.sp+'" aria-label="Remove bookmark">&times;</button></div>'}).join('')+'</div>':'<div class="soon">No bookmarks yet.<br>Open a book and tap the ribbon.</div>';
  }else{
    var list=BOOKS.filter(function(b){return (mmode==='fin'?isRead(b.id):(mtag==='All'||tagsOf(b).indexOf(mtag)>-1))&&(!words.length||match(b,words))});
    list.sort(function(a,b){var q=words[0]||'',as=norm(a.title).indexOf(q)===0?0:1,bs=norm(b.title).indexOf(q)===0?0:1;return as-bs||(a.title<b.title?-1:1)});
    if(list.length)h='<div class="cnt">'+list.length+' book'+(list.length>1?'s':'')+'</div><div class="list">'+list.map(function(b){return '<button class="res" data-open="'+b.id+'"><span class="mc" style="--c:'+b.color+'"></span><span class="tx"><b>'+esc(b.title)+'</b><small>'+esc(b.author)+' &middot; '+esc(tagsOf(b).join(', '))+'</small></span>'+(isRead(b.id)?'<i>&#10003;</i>':'')+'</button>'}).join('')+'</div>';
    else if(mmode==='fin')h='<div class="soon">No finished books yet.<br>Tap "Mark as read" when you finish one.</div>';
    else if(!words.length&&mtag==='Mystery & suspense')h='<div class="soon">No mystery or suspense books yet. They are coming soon! &#9825;</div>';
    else h='<div class="soon">No book found.<br>Try another word, or send me the book and I will add it.</div>';
  }
  $('#mres').innerHTML=h;
}
mq.addEventListener('input',renderMail);
mail.addEventListener('click',function(e){
  if(e.target===mail||e.target.id==='mailx'){closeMail();return}
  var mm=e.target.closest('[data-mm]');if(mm){var v=mm.getAttribute('data-mm');mmode=mmode===v?'':v;renderMail();return}
  var mt=e.target.closest('[data-mt]');if(mt){mtag=mt.getAttribute('data-mt');mmode='';renderMail();$('#mres').scrollTop=0;return}
  var rm=e.target.closest('[data-rm]');if(rm){var p=rm.getAttribute('data-rm').split('|');bms=bms.filter(function(x){return !(x.id===p[0]&&x.sp===p[1])});store.set('bam.bm',bms);if(cur)refreshMarks();renderMail();toast('Bookmark removed');return}
  var op=e.target.closest('[data-open]');
  if(op){
    var id=op.getAttribute('data-open'),sp=op.getAttribute('data-sp');closeMail();
    setTimeout(function(){
      if(sp&&cur&&cur.id===id&&$('#reader').classList.contains('on')){goToSp(sp);return}
      jump=sp?{sp:sp}:null;
      if(location.hash==='#book-'+id&&$('#reader').classList.contains('on'))return;
      location.hash='book-'+id;
    },260);
  }
});
mail.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.hasAttribute&&e.target.hasAttribute('data-open'))e.target.click()});

/* ---------- buttons and keys ---------- */
var jump=null;
document.addEventListener('click',function(e){
  var c=e.target.closest('[data-tag]');if(c){tag=c.getAttribute('data-tag');renderShelf();return}
  var b=e.target.closest('.bk[data-id],.go[data-id]');if(b){location.hash='book-'+b.getAttribute('data-id');return}
  var a=e.target.closest('[data-act]');
  if(a){var k=a.getAttribute('data-act');if(k==='mail')openMail();else if(k==='music')openSheet('music');else if(k==='font')openSheet('font')}
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){if(sheetOpen()){closeSheet();return}if(mail.classList.contains('on')){closeMail();return}if($('#lb').classList.contains('on')){closeLb();return}if($('#reader').classList.contains('on'))location.hash='shelf';return}
  if(sheetOpen()||mail.classList.contains('on')||$('#lb').classList.contains('on'))return;
  var tn=(document.activeElement&&document.activeElement.tagName)||'';if(tn==='INPUT')return;
  if(!$('#reader').classList.contains('on'))return;
  if(e.key==='ArrowRight')pf&&pf.flipNext();else if(e.key==='ArrowLeft')pf&&pf.flipPrev();
});
var rzT;window.addEventListener('resize',function(){clearTimeout(rzT);rzT=setTimeout(function(){if($('#shelf').classList.contains('on'))renderShelf()},150)});

/* ---------- routing ---------- */
function show(id){['splash','shelf','reader'].forEach(function(v){$('#'+v).classList.toggle('on',v===id)});document.body.classList.toggle('app-on',id!=='splash')}
var opened=false;
function route(){
  if(!opened)return;
  var h=(location.hash||'').replace('#','');
  if(h.indexOf('book-')===0){
    var b=byId(h.slice(5));
    if(b){if(!cur||cur.id!==b.id||!$('#reader').classList.contains('on')){var j=jump;jump=null;openBook(b,j||{})}return}
  }
  cur=null;curPages=[];openTok++;if(pf){try{pf.destroy()}catch(e){}pf=null}
  $('#book').innerHTML='';closeLb();
  show('shelf');renderShelf();
}
window.addEventListener('hashchange',route);
function openApp(){
  if(opened)return;opened=true;
  var s=$('#splash');s.classList.add('out');
  setTimeout(function(){route();s.classList.remove('out');if(!store.get('bam.hint',0)){store.set('bam.hint',1);setTimeout(function(){var t=$('#cordtip');t.textContent='Pull the thread ✦';t.classList.add('on');setTimeout(function(){t.classList.remove('on')},3200)},900)}},450);
}
$('#splash').addEventListener('click',openApp);
$('#splash').addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')openApp()});

/* ---------- start ---------- */
applyTheme(theme,false);
document.documentElement.style.setProperty('--fs',FS[fsKey]||1);
$('#splashimg').src=CFG.cover||'cover.jpg';
$('#foot').innerHTML=esc(CFG.footer||'')+' <b>Made with &#9825; by '+esc(CFG.owner||'Nia')+'</b>';
updMusicUI();
if(CFG.pwa&&'serviceWorker' in navigator){try{window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}catch(e){}}
(function load(i){
  var s=document.createElement('script');s.src='books-'+i+'.js';
  s.onload=function(){load(i+1)};
  s.onerror=function(){assignTags();renderShelf()};
  document.head.appendChild(s);
})(1);
})();
