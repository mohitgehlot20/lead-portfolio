const CACHE = 'mg-energy-lab-v2';
const files = ['index.html','styles.css','app.js','app.webmanifest','stack.svg','icon-192.png','icon-512.png'];
const paths = new Set(files.map(file=>new URL(file,self.location.href).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(name=>name.startsWith('mg-energy-lab-')&&name!==CACHE).map(name=>caches.delete(name))))));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!paths.has(event.request.url))return;
  event.respondWith(fetch(event.request).catch(()=>caches.match(event.request)));
});
