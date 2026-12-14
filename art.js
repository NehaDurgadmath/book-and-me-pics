/* Picture page made from code: every book gets its own pretty card (colour, little shapes, title, groups).
   Used when the app has no photo pictures (the GitHub version). */
(function(){
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rgb(c){c=c.replace('#','');if(c.length===3)c=c.replace(/(.)/g,'$1$1');return [parseInt(c.substr(0,2),16),parseInt(c.substr(2,2),16),parseInt(c.substr(4,2),16)]}
function mix(c,t,a){var x=rgb(c),y=rgb(t);return 'rgb('+x.map(function(v,i){return Math.round(v+(y[i]-v)*a)}).join(',')+')'}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var M={
star:function(f){var p=[];for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=i%2?4.6:10;p.push((Math.cos(a)*r).toFixed(1)+','+(Math.sin(a)*r).toFixed(1))}return '<polygon points="'+p.join(' ')+'" fill="'+f+'"/>'},
sparkle:function(f){return '<path d="M0-11Q1.5-1.5 11 0 1.5 1.5 0 11-1.5 1.5-11 0-1.5-1.5 0-11z" fill="'+f+'"/>'},
heart:function(f){return '<path d="M0 9C-14-1-11-11-4-10-1.5-9.5 0-7 0-5 0-7 1.5-9.5 4-10 11-11 14-1 0 9z" fill="'+f+'"/>'},
cloud:function(f){return '<path d="M-10 5a5 5 0 0 1 1-9.5 7 7 0 0 1 13.5 1.5 4.5 4.5 0 0 1 0 8z" fill="'+f+'"/>'},
leaf:function(f){return '<path d="M-8 8C-9-4 0-10 9-9 10 1 3 9-8 8z" fill="'+f+'"/><path d="M-8 8L4-4" stroke="rgba(0,0,0,.18)" stroke-width="1.2" fill="none"/>'},
coin:function(f){return '<circle r="9" fill="'+f+'"/><circle r="5.8" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="1.5"/>'},
drop:function(f){return '<path d="M0-10Q9 1 6 6a7 7 0 0 1-12 0Q-9 1 0-10z" fill="'+f+'"/>'},
book:function(f){return '<rect x="-8" y="-10" width="16" height="20" rx="2" fill="'+f+'"/><path d="M-4-10v20" stroke="rgba(0,0,0,.2)" stroke-width="1.5"/>'},
moon:function(f){return '<path d="M3-10a10 10 0 1 0 7 15A8.5 8.5 0 0 1 3-10z" fill="'+f+'"/>'},
flower:function(f){var o='';for(var i=0;i<5;i++){var a=i*Math.PI*2/5;o+='<circle cx="'+(Math.cos(a)*5.5).toFixed(1)+'" cy="'+(Math.sin(a)*5.5).toFixed(1)+'" r="4.5" fill="'+f+'"/>'}return o+'<circle r="3" fill="rgba(255,210,90,.95)"/>'},
bolt:function(f){return '<path d="M2-11L-6 2h5l-2 9L7-3H2z" fill="'+f+'"/>'},
check:function(f){return '<circle r="9" fill="'+f+'"/><path d="M-4 0l3 3.5 5.5-7" stroke="rgba(0,0,0,.28)" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'},
dot:function(f){return '<circle r="4" fill="'+f+'"/>'}
};
var BY={'Motivational':['star','sparkle','bolt','dot'],'Habits & focus':['check','dot','sparkle','leaf'],'Mind & calm':['cloud','moon','leaf','dot'],'Money & career':['coin','leaf','star','sparkle'],'Love & relationships':['heart','flower','sparkle','dot'],'Emotional':['drop','heart','moon','star'],'Novels':['book','moon','star','leaf'],'Spiritual':['moon','sparkle','flower','star'],'ADHD & brain':['bolt','sparkle','dot','star'],'Health & body':['leaf','flower','drop','heart'],'Mystery & suspense':['moon','star','sparkle','book']};
function wrap(t,fs,maxw){var words=t.split(' '),lines=[],cur='';words.forEach(function(w){var test=cur?cur+' '+w:w;if(test.length*fs*.47>maxw&&cur){lines.push(cur);cur=w}else cur=test});if(cur)lines.push(cur);return lines}
window.makeArt=function(b){
  var id=b.id,r=rng(hash(id)),c=b.color||'#b5524a',tags=b.tags&&b.tags.length?b.tags:[b.cat||'Motivational'];
  var motifs=BY[tags[0]]||BY['Motivational'];
  var pal=['#ffffff','#fff3d6',mix(c,'#ffffff',.55),mix(c,'#ffffff',.78),mix(c,'#000000',.2)];
  var W=420,H=588,LX=40,LY=176,LW=340,LH=236,shapes='';
  for(var i=0,n=0;n<26&&i<400;i++){
    var x=r()*W,y=r()*H,s=.8+r()*1.7;
    var half=12*s+6;
    if(x>LX-half&&x<LX+LW+half&&y>LY-half&&y<LY+LH+half)continue;
    if(y<44&&x>110&&x<310)continue;
    var m=motifs[Math.floor(r()*motifs.length)],f=pal[Math.floor(r()*pal.length)],op=.45+r()*.5;
    shapes+='<g transform="translate('+x.toFixed(0)+' '+y.toFixed(0)+') rotate('+Math.round(r()*60-30)+') scale('+s.toFixed(2)+')" opacity="'+op.toFixed(2)+'">'+M[m](f)+'</g>';n++;
  }
  var t=b.title,fs=t.length<=14?58:t.length<=26?47:38,lines=wrap(t,fs,LW-44);
  while(lines.length>3&&fs>28){fs-=4;lines=wrap(t,fs,LW-44)}
  var lh=fs*1.05,th=lines.length*lh,ty=LY+(LH-th-70)/2+fs*.82;
  var tx=lines.map(function(l,i){return '<text x="'+(W/2)+'" y="'+(ty+i*lh).toFixed(0)+'" text-anchor="middle" font-family="Gaegu,cursive" font-weight="700" font-size="'+fs+'" fill="#3b2f2a">'+esc(l)+'</text>'}).join('');
  var ay=ty+(lines.length-1)*lh+50;
  var chips='',cx=0,show=tags.slice(0,2),widths=show.map(function(g){return g.length*11+30}),total=widths.reduce(function(a,v){return a+v},0)+(show.length-1)*10,x0=(W-total)/2;
  show.forEach(function(g,i){chips+='<rect x="'+x0.toFixed(0)+'" y="446" width="'+widths[i]+'" height="34" rx="17" fill="rgba(255,255,255,.88)"/><text x="'+(x0+widths[i]/2).toFixed(0)+'" y="469" text-anchor="middle" font-family="Gaegu,cursive" font-weight="700" font-size="21" fill="#5a463d">'+esc(g)+'</text>';x0+=widths[i]+10});
  var gid='ag'+hash(id);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Art card for '+esc(t)+'"><defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+mix(c,'#ffffff',.32)+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient></defs>'
   +'<rect width="'+W+'" height="'+H+'" fill="url(#'+gid+')"/>'+shapes
   +'<text x="'+(W/2)+'" y="84" text-anchor="middle" font-family="Gaegu,cursive" font-weight="700" font-size="26" letter-spacing="6" fill="rgba(255,255,255,.9)">BOOK AND ME</text>'
   +'<rect x="'+LX+'" y="'+LY+'" width="'+LW+'" height="'+LH+'" rx="22" fill="#fffaf0"/><rect x="'+(LX+8)+'" y="'+(LY+8)+'" width="'+(LW-16)+'" height="'+(LH-16)+'" rx="16" fill="none" stroke="'+mix(c,'#ffffff',.5)+'" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>'
   +tx+'<path d="M'+(W/2-24)+' '+(ay-27).toFixed(0)+'q6-6 12 0t12 0t12 0t12 0" fill="none" stroke="'+c+'" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>'
   +'<text x="'+(W/2)+'" y="'+ay.toFixed(0)+'" text-anchor="middle" font-family="Literata,Georgia,serif" font-weight="600" font-size="15" letter-spacing="2.6" fill="#7d6d62">'+esc(String(b.author).toUpperCase())+'</text>'
   +chips
   +'<text x="'+(W/2)+'" y="540" text-anchor="middle" font-family="Gaegu,cursive" font-size="24" fill="rgba(255,255,255,.92)">about '+(b.mins||10)+' minutes &#9825;</text></svg>';
};
})();
