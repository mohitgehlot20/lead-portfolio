// Discrete time simulation. A seeded PRNG makes the comparison reproducible.
function simulate({jobs=240,outage=3,capacity=50,limit=6,backoff=false}={}) {
  let seed=73;
  function random() {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const queue=[Array(jobs).fill(1)], ticks=[];
  let complete=0,failed=0,total=0;
  for (let t=0;t<queue.length;t++) {
    const due=queue[t]||[];
    const served=t<outage?0:Math.min(due.length,capacity);
    ticks.push({attempts:due.length,served});
    total+=due.length;
    complete+=served;
    for (const n of due.slice(served)) {
      if (n===limit) {failed++;continue;}
      const wait=backoff ? 1+Math.floor(random()*Math.min(2**n,8)) : 1;
      if(!queue[t+wait])queue[t+wait]=[];
      queue[t+wait].push(n+1);
    }
  }
  return {complete,failed,total,ticks,elapsed:ticks.length-1};
}
if(typeof module!=='undefined') module.exports=simulate;
