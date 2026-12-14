/* Lets the app open without internet after the first visit. Music is not saved (it is big), so music needs internet. */
var V='bam-v3';
var SHELL=['./','index.html','style.css','app.js','config.js','meta.js','stickers.js','art.js','page-flip.js','manifest.webmanifest','cover.jpg','icon-192.png','icon-512.png','icon-180.png',
 'fonts/gaegu-latin-400-normal.woff2','fonts/gaegu-latin-700-normal.woff2','fonts/literata-latin-400-normal.woff2','fonts/literata-latin-600-normal.woff2','fonts/literata-latin-400-italic.woff2'];
function getBooks(c,i){return fetch('books-'+i+'.js',{cache:'no-cache'}).then(function(r){if(!r.ok)return;return c.put('books-'+i+'.js',r).then(function(){return getBooks(c,i+1)})}).catch(function(){})}
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})})).then(function(){return getBooks(c,1)})}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.headers.has('range')||/\/music\//.test(u.pathname)||r.destination==='audio')return;
  var fontOrPic=/\.(woff2|png|jpg)$/.test(u.pathname);
  if(fontOrPic){e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res})}));return}
  e.respondWith(fetch(r).then(function(res){if(res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res}).catch(function(){return caches.match(r).then(function(m){return m||(r.mode==='navigate'?caches.match('index.html'):Response.error())})}));
});
