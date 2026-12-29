const assert=require('node:assert/strict');
const simulate=require('./model.js');
for(let outage=0;outage<=12;outage++){
  for(let capacity=10;capacity<=240;capacity+=10){
    for(const backoff of [true,false]){
      const s={outage,capacity,backoff};
      const run=simulate(s);
      assert.equal(run.complete+run.failed,240);
      assert.ok(run.total>=240&&run.total<=1440);
      assert.ok(run.elapsed<=(backoff?30:5));
      assert.equal(run.ticks.reduce((n,t)=>n+t.attempts,0),run.total);
      assert.equal(run.ticks.reduce((n,t)=>n+t.served,0),run.complete);
      run.ticks.forEach((tick,t)=>assert.ok(tick.served<=(t<outage?0:capacity)));
      if(!backoff) assert.equal(run.complete,Math.min(240,Math.max(0,6-outage)*capacity));
      assert.deepEqual(run,simulate(s));
    }
  }
}
console.log("All 624 parameter combinations passed.");
