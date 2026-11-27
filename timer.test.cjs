const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/workout-timer.html','utf8');
const ctx=vm.createContext({});
vm.runInContext(html.match(/<script id="timer-engine">([\s\S]*?)<\/script>/)[1],ctx);
const run=(code)=>JSON.parse(JSON.stringify(vm.runInContext(code,ctx)));
test('HIIT has no rest after the final work round',()=>{
  assert.deepEqual(run('buildPlan(presets.hiit).map(p=>p.key)'),['ready','work','rest','work','rest','work','rest','work','rest','work','rest','work','rest','work','rest','work']);
  assert.equal(run('buildPlan(presets.hiit).reduce((s,p)=>s+p.ms,0)'),465000);
});
test('Tabata is 8 rounds of 20s work and 10s rest',()=>{
  const keys=run('buildPlan(presets.tabata).map(p=>p.key)');
  assert.equal(keys.filter(k=>k==='work').length,8);
  assert.equal(keys.filter(k=>k==='rest').length,7);
  assert.equal(run('buildPlan(presets.tabata).reduce((s,p)=>s+p.ms,0)'),235000);
});
test('lift counts a full rest; bike includes warm-up and cool-down',()=>{
  assert.deepEqual(run('buildPlan(presets.lift)'),[{key:'rest',round:1,ms:90000}]);
  assert.deepEqual(run('(() => {const p=buildPlan(presets.bike);return [p[0].key,p[1].key,p.at(-1).key];})()'),['ready','warmup','cooldown']);
});
test('delayed callbacks catch up without pushing deadlines',()=>{
  const s=run('advance(startClock(buildPlan(presets.hiit),1000),67000)');
  assert.equal(s.index,3);assert.equal(s.left,39000);
  assert.equal(run('advance(startClock(buildPlan(presets.hiit),1000),466000).mode'),'done');
});
test('pause, resume and skip preserve expected remaining time',()=>{
  const s=run('(() => {const p=pauseClock(startClock(buildPlan(presets.hiit),0),2000); const q=resumeClock(p,10000); return [p.left, advance(q,11000).left,skipPhase(p,10000).mode,skipPhase(q,11000).left];})()');
  assert.deepEqual(s,[3000,2000,'paused',40000]);
});
test('invalid configurations fail and display rounds seconds up',()=>{
  assert.equal(run('buildPlan({...presets.hiit,work:0,rest:0}).length'),0);
  assert.equal(run('valid({...presets.hiit,rounds:100})'),false);
  assert.equal(run('timeText(1001)'),'00:02');
});
