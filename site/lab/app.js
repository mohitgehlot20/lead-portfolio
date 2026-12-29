console.log('energy lab: loading sample data...');
// 28 synthetic observations: mean outdoor temperature in °C and consumption in kWh.
const samples = [
  [20,8],[21,10],[22,7],[23,12],[24,10],[24,13],[25,11],
  [26,14],[26,11],[27,15],[28,17],[28,12],[29,17],[29,14],
  [30,18],[31,16],[32,20],[32,16],[33,19],[34,21],[34,18],
  [35,22],[36,23],[37,22],[37,26],[38,23],[39,27],[40,25]
];
console.log(samples.length, 'days loaded, fitting the model...');
const mean = arr => arr.reduce((sum,n) => sum+n,0) / arr.length;
const avgX = mean(samples.map(([x]) => x));
const avgY = mean(samples.map(([,y]) => y));
const slope = mean(samples.map(([x,y]) => (x-avgX)*(y-avgY))) /
              mean(samples.map(([x]) => (x-avgX)**2));
const predict = x => avgY + slope*(x-avgX);
console.log('model fitted. slope:',slope.toFixed(3),'kWh/°C');
console.log('rendering the chart...');
const el = id => document.getElementById(id);
function add(parent,tag,props,text) {
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(props)) n.setAttribute(k,v);
  if(text) n.textContent=text;
  el(parent).append(n);
}
const X = x => 42+(x-20)*17;
const Y = y => 244-7*y;
for(let y=0;y<=30;y+=5) {
  add('grid','line',{x1:42,y1:Y(y),x2:382,y2:Y(y),stroke:'#dce2ee'});
  add('grid','text',{x:30,y:Y(y)+5,'text-anchor':'end'},String(y));
}
add('grid','text',{x:8,y:16},'kWh');
for(let x=20;x<=40;x+=5) add('grid','text',{x:X(x),y:267,'text-anchor':'middle'},x+'°C');
for(const [x,y] of samples) add('points','circle',{cx:X(x),cy:Y(y),r:4.3,fill:'#779bfa'});
el('fit').setAttribute('d','M42 '+Y(predict(20))+' L382 '+Y(predict(40)));
el('slope').textContent='In this sample, each extra degree corresponds to '+slope.toFixed(2)+' kWh more electricity per day. The model runs locally in your browser.';
function update(){
  const t=Number(el('temp').value),value=predict(t),delta=value-predict(25);
  el('degrees').textContent=t+' °C';
  el('prediction').textContent=value.toFixed(1)+' kWh';
  el('delta').textContent=delta===0?'Reference temperature':Math.abs(delta).toFixed(1)+' kWh '+(delta>0?'more':'less')+' than at 25 °C';
  el('guide').setAttribute('d','M42 '+Y(value)+' H'+X(t)+' V244');
  el('mark').setAttribute('cx',X(t));
  el('mark').setAttribute('cy',Y(value));
}
function reportEstimate(){
  console.log('temperature:',el('degrees').textContent,'estimated usage:',el('prediction').textContent);
}
el('temp').addEventListener('input',update);
el('temp').addEventListener('change',reportEstimate);
el('reset').onclick=()=>{console.log('reset clicked');el('temp').value=32;update();reportEstimate();};
update();
console.log('energy chart ready');
reportEstimate();
document.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>console.log('back to portfolio')));
if('serviceWorker' in navigator && location.protocol==='https:'){
  navigator.serviceWorker.register('./sw.js').catch(()=>{ /* The online demo also works without a cache. */ });
}
