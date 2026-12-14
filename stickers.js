/* Music box: 15 tracks, each with a cute sticker (drawn in SVG, so it stays sharp on any screen).
   To rename a track or change its sticker, edit this list. */
(function(){
var S='stroke="#6b4f45" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
function face(cx,cy,w,blush){w=w||10;var o='<circle cx="'+(cx-w/2)+'" cy="'+cy+'" r="1.9" fill="#6b4f45"/><circle cx="'+(cx+w/2)+'" cy="'+cy+'" r="1.9" fill="#6b4f45"/><path d="M'+(cx-2.6)+' '+(cy+3.8)+'q2.6 2.6 5.2 0" fill="none" '+S+' stroke-width="1.8"/>';
  if(blush!==false)o+='<ellipse cx="'+(cx-w/2-3.4)+'" cy="'+(cy+3.4)+'" rx="2.8" ry="1.8" fill="#ff9fb0" opacity=".75"/><ellipse cx="'+(cx+w/2+3.4)+'" cy="'+(cy+3.4)+'" rx="2.8" ry="1.8" fill="#ff9fb0" opacity=".75"/>';return o}
function star(cx,cy,r,f){var p=[];for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p.push((cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1))}return '<polygon points="'+p.join(' ')+'" fill="'+(f||'#ffd96b')+'" '+S+' stroke-width="1.6"/>'}
function rays(cx,cy,r1,r2,n){var o='';for(var i=0;i<n;i++){var a=i*2*Math.PI/n;o+='M'+(cx+Math.cos(a)*r1).toFixed(1)+' '+(cy+Math.sin(a)*r1).toFixed(1)+'L'+(cx+Math.cos(a)*r2).toFixed(1)+' '+(cy+Math.sin(a)*r2).toFixed(1)}return '<path d="'+o+'" fill="none" '+S+' stroke="#f0b429"/>'}
var cloud='M17 45a10 10 0 0 1 1.5-19.5 14 14 0 0 1 27.5 2.5 8.5 8.5 0 0 1-.5 17z';
var heart='M32 55C9 40 7 21 19 15c6-3 11 0 13 6 2-6 7-9 13-6 12 6 10 25-13 40z';
var SV={
mug:'<path d="M17 28h28v16a10 10 0 0 1-10 10H27a10 10 0 0 1-10-10z" fill="#fff4e0" '+S+'/><path d="M45 32h3a6 6 0 0 1 0 12h-3" fill="none" '+S+'/><path d="M24 22q-3-4 0-8M32 22q-3-4 0-8M40 22q-3-4 0-8" fill="none" '+S+' stroke="#d9b99c"/>'+face(31,38),
sun:'<circle cx="32" cy="32" r="14" fill="#ffd96b" '+S+'/>'+rays(32,32,20,27,8)+face(32,31),
moon:'<path d="M40 9a23 23 0 1 0 15 36A19 19 0 0 1 40 9z" fill="#ffe08a" '+S+'/><path d="M17 30q2-2.4 4 0M26 30q2-2.4 4 0M21.5 37q2.6 2.6 5.2 0" fill="none" '+S+' stroke-width="1.8"/><ellipse cx="16" cy="37" rx="2.6" ry="1.7" fill="#ff9fb0" opacity=".75"/><ellipse cx="31" cy="37" rx="2.6" ry="1.7" fill="#ff9fb0" opacity=".75"/>'+star(50,14,6)+star(55,30,3.5,'#fff2b0'),
rain:'<path d="'+cloud+'" fill="#e4eefa" '+S+' transform="translate(0 -5)"/>'+face(32,30)+'<path d="M21 46q-2.5 4 0 6 2.5-2 0-6zM32 50q-2.5 4 0 6 2.5-2 0-6zM43 46q-2.5 4 0 6 2.5-2 0-6z" fill="#8ec5f0" '+S+' stroke-width="1.5"/>',
flower:[0,1,2,3,4].map(function(i){var a=i*2*Math.PI/5-Math.PI/2;return '<circle cx="'+(32+Math.cos(a)*13).toFixed(1)+'" cy="'+(28+Math.sin(a)*13).toFixed(1)+'" r="9" fill="#ffb7c9" '+S+'/>'}).join('')+'<circle cx="32" cy="28" r="9" fill="#ffe08a" '+S+'/>'+face(32,27,7,false)+'<path d="M32 47v13" fill="none" '+S+'/><path d="M32 54q9-1 11-8-9 0-11 8z" fill="#a9dba0" '+S+' stroke-width="1.6"/>',
plant:'<path d="M32 34C30 22 22 18 15 19c0 9 6 15 17 15zM32 34c2-12 10-17 18-16 0 10-7 16-18 16z" fill="#a9dba0" '+S+'/><path d="M19 38h26l-3 20H22z" fill="#f2b98c" '+S+'/>'+face(32,47,9),
cloud:'<path d="'+cloud+'" fill="#fff" '+S+' transform="translate(0 4)"/>'+face(32,38,10),
bear:'<circle cx="16" cy="19" r="8" fill="#d9a577" '+S+'/><circle cx="48" cy="19" r="8" fill="#d9a577" '+S+'/><circle cx="32" cy="34" r="21" fill="#e2b48a" '+S+'/><ellipse cx="32" cy="41" rx="9" ry="7" fill="#f8e1c8" '+S+' stroke-width="1.6"/><ellipse cx="32" cy="38" rx="3" ry="2.2" fill="#6b4f45"/><circle cx="23" cy="30" r="2" fill="#6b4f45"/><circle cx="41" cy="30" r="2" fill="#6b4f45"/><path d="M29 44q3 2.5 6 0" fill="none" '+S+' stroke-width="1.6"/><ellipse cx="17" cy="38" rx="3.5" ry="2.2" fill="#ff9fb0" opacity=".7"/><ellipse cx="47" cy="38" rx="3.5" ry="2.2" fill="#ff9fb0" opacity=".7"/>',
tea:'<path d="M18 24h28l-3.5 32h-21z" fill="#f6e2c8" '+S+'/><rect x="15" y="19" width="34" height="7" rx="3.5" fill="#ffd0de" '+S+'/><path d="M37 19l4-13" fill="none" '+S+' stroke="#ff8fab" stroke-width="3"/>'+[24,30,36,41].map(function(x,i){return '<circle cx="'+x+'" cy="'+(i%2?51:52)+'" r="2.6" fill="#6b4f45"/>'}).join('')+face(32,38,9),
rainbow:[['#ff9aa9',26],['#ffd36b',20],['#9ad7ab',14],['#8ec5f0',8]].map(function(a){return '<path d="M'+(32-a[1])+' 44a'+a[1]+' '+a[1]+' 0 0 1 '+(a[1]*2)+' 0" fill="none" stroke="'+a[0]+'" stroke-width="5.4" stroke-linecap="butt"/>'}).join('')+'<path d="M6 44a26 26 0 0 1 52 0" fill="none" '+S+' stroke-width="1.4" opacity=".0"/><circle cx="10" cy="46" r="6" fill="#fff" '+S+' stroke-width="1.8"/><circle cx="54" cy="46" r="6" fill="#fff" '+S+' stroke-width="1.8"/>',
bow:'<path d="'+heart+'" fill="#ffb3c7" '+S+'/><path d="M32 17 22 8q-3 6 0 12zM32 17 42 8q3 6 0 12z" fill="#ff6f9c" '+S+' stroke-width="1.8"/><circle cx="32" cy="16" r="3" fill="#ff6f9c" '+S+' stroke-width="1.6"/>'+face(32,35,12),
cat:'<path d="M13 28 14 8l15 11zM51 28 50 8 35 19z" fill="#fff" '+S+'/><path d="M17 23l.6-8 6 4.5zM47 23l-.6-8-6 4.5z" fill="#ffc1d0"/><ellipse cx="32" cy="36" rx="21" ry="18" fill="#fff" '+S+'/><path d="M26 29q0-6 6-6" fill="none" stroke="#ffd0a0" stroke-width="5"/><circle cx="24" cy="35" r="2" fill="#6b4f45"/><circle cx="40" cy="35" r="2" fill="#6b4f45"/><path d="M30 40l2 2 2-2z" fill="#ff8fab" '+S+' stroke-width="1.2"/><path d="M32 42q-2 3-5 2M32 42q2 3 5 2" fill="none" '+S+' stroke-width="1.5"/><path d="M13 38h-8M13 42l-7 3M51 38h8M51 42l7 3" fill="none" '+S+' stroke-width="1.4"/><ellipse cx="18" cy="41" rx="3.4" ry="2" fill="#ff9fb0" opacity=".7"/><ellipse cx="46" cy="41" rx="3.4" ry="2" fill="#ff9fb0" opacity=".7"/>',
bunny:'<ellipse cx="23" cy="17" rx="7" ry="15" fill="#fff" '+S+'/><ellipse cx="41" cy="17" rx="7" ry="15" fill="#fff" '+S+'/><ellipse cx="23" cy="18" rx="3" ry="9" fill="#ffc1d0"/><ellipse cx="41" cy="18" rx="3" ry="9" fill="#ffc1d0"/><circle cx="32" cy="40" r="18" fill="#fff" '+S+'/>'+face(32,39,12)+'<path d="M30 43l2 1.8 2-1.8z" fill="#ff8fab"/>',
phones:'<path d="M12 38a20 20 0 0 1 40 0" fill="none" '+S+' stroke="#ff8fab" stroke-width="4.5"/><rect x="7" y="34" width="12" height="20" rx="6" fill="#ffb3c7" '+S+'/><rect x="45" y="34" width="12" height="20" rx="6" fill="#ffb3c7" '+S+'/><path d="M32 51C24 46 23 40 27 38c2-1 4 0 5 2 1-2 3-3 5-2 4 2 3 8-5 13z" fill="#ff6f9c" '+S+' stroke-width="1.6"/>',
book:'<rect x="14" y="10" width="34" height="46" rx="5" fill="#ffe0ea" '+S+'/><path d="M20 10v46" fill="none" '+S+'/>'+[16,22,28,34].map(function(y){return '<circle cx="14" cy="'+y+'" r="2.2" fill="#fff" '+S+' stroke-width="1.5"/>'}).join('')+'<path d="M36 30C30 26 29 21 32 20c2 0 3 1 4 3 1-2 2-3 4-3 3 1 2 6-4 10z" fill="#ff8fab" '+S+' stroke-width="1.5"/><path d="M26 42h16M26 47h11" fill="none" '+S+' stroke-width="1.6"/><g transform="rotate(32 50 40)"><rect x="46" y="22" width="8" height="30" fill="#ffd96b" '+S+' stroke-width="1.8"/><path d="M46 52l4 8 4-8z" fill="#f6dcc0" '+S+' stroke-width="1.8"/><rect x="46" y="22" width="8" height="5" fill="#ff9fb0" '+S+' stroke-width="1.8"/></g>'
};
function t(n,f,by,sv){return {name:n,file:'music/'+f+'.mp3',by:by,svg:SV[sv]}}
window.STICKERS=[
t('Cozy Cafe Jazz','01-cozy-cafe-jazz','atlasaudio','mug'),
t('Sunday Guitar','02-sunday-guitar','atlasaudio','sun'),
t('Slow Evening','03-slow-evening','verclub_music','moon'),
t('Rainy Day Piano','04-rainy-day-piano','the_mountain','rain'),
t('Soft Morning','05-soft-morning','leberch','flower'),
t('Quiet Hills','06-quiet-hills','the_mountain','plant'),
t('Floating Clouds','07-floating-clouds','andriig','cloud'),
t('Warm Blanket','08-warm-blanket','leberch','bear'),
t('Tea Time','09-tea-time','atlasaudio','tea'),
t('Dreamy Pastel','10-dreamy-pastel','velariomusic','rainbow'),
t('Barbie World','11-barbie-world','electroanimals','bow'),
t('Oh Good Girl','12-oh-good-girl','thepinkwitchtg','cat'),
t("Don't Be Shy",'13-dont-be-shy','alanajordan','bunny'),
t('Girly Chill','14-girly-chill','','phones'),
t('Study Vibes','15-study-vibes','office4411','book')
];
})();
