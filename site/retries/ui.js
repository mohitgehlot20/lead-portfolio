console.log('retry simulator: running both strategies for 240 jobs...');
let lastRun;
const get=id=>document.getElementById(id);
function plot(id,result,span,settings) {
  const x=t=>38+364*t/span;
  const y=count=>174-count/240*145;
  const step=364/span;
  const bars=result.ticks.map(({attempts,served},t)=>
    '<rect fill="#244bec" x="'+(x(t)+step*.11)+'" y="'+y(attempts)+'" width="'+step*.78+'" height="'+(174-y(attempts))+'"><title>Second '+t+' · '+attempts+' attempts · '+served+' completed</title></rect>').join('');
  const labels=[0,120,240].map(n=>'<text x="30" y="'+(y(n)+4)+'" text-anchor="end">'+n+'</text><path d="M38 '+y(n)+' H402" stroke="#dee4ed"/>').join('');
  const axis=[0,span/4,span/2,span*3/4].map(n=>'<text x="'+x(n)+'" y="196">'+n+'s</text>').join('');
  get(id).innerHTML='<dl><div><dt>Completed</dt><dd>'+result.complete+'/240</dd></div><div><dt>Attempts</dt><dd>'+result.total+'</dd></div><div><dt>Last attempt</dt><dd>'+result.elapsed+'s</dd></div></dl>'+
  '<svg viewBox="0 0 430 212" role="img" aria-label="Attempts by second. Peak of 240 requests at the start. '+result.failed+' jobs exhausted their retry limit.">'+
  '<rect fill="#ffead7" x="38" y="17" width="'+step*settings.outage+'" height="157"/>'+labels+bars+
  '<line stroke="#008365" stroke-width="2" stroke-dasharray="5 3" x1="'+x(settings.outage)+'" x2="402" y1="'+y(settings.capacity)+'" y2="'+y(settings.capacity)+'"/>'+axis+
  '<text x="402" text-anchor="end" y="196">'+span+'s</text></svg>';
}
function render(){
  const s={outage:Number(get('outage').value),capacity:Number(get('capacity').value)};
  get('duration').textContent=s.outage+' s';
  get('rate').textContent=s.capacity+' jobs/s';
  const a=simulate(s), b=simulate({...s,backoff:true});
  const span=Math.ceil(Math.max(12,s.outage+1,a.ticks.length,b.ticks.length)/4)*4;
  plot('fixed',a,span,s);plot('spread',b,span,s);
  lastRun={outage:s.outage,capacity:s.capacity,fixed:a.complete,jitter:b.complete};
  const change=b.complete-a.complete;
  const difference=change===0?'Both policies finished the same number of jobs.':
  'Backoff with jitter finished '+Math.abs(change)+(change>0?' more':' fewer')+(Math.abs(change)===1?' job.':' jobs.');
  const end=b.elapsed-a.elapsed;
  get('summary').textContent=difference+' '+(end===0?'Both policies stopped at the same time.':'The last backoff attempt came '+Math.abs(end)+' second'+(Math.abs(end)===1?'':'s')+(end>0?' later.':' earlier.'));
}
get('outage').oninput=get('capacity').oninput=render;
function printRun() {
  console.log('outage:',lastRun.outage,'seconds, capacity:',lastRun.capacity,'jobs/s');
  console.log('jobs completed → fixed:',lastRun.fixed,'with jitter:',lastRun.jitter);
}
get('outage').onchange=get('capacity').onchange=printRun;
get('reset').onclick=()=>{
  console.log('reset clicked, loading defaults...');
  get('outage').value=3;
  get('capacity').value=50;
  render();
  printRun();
};
get('summary').closest('main').querySelector('details').addEventListener('toggle',e=>console.log('assumptions',e.target.open?'shown':'hidden'));
document.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
  console.log(link.hasAttribute('download')?'simulator source download clicked':'back to portfolio');
}));
render();
console.log('both charts rendered');
printRun();
