const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('index.html','utf8');
const fn = source.slice(source.indexOf('function additionsFromBackup('),source.indexOf('function showRoutineLibrary('));
const add = vm.runInNewContext(fn+';additionsFromBackup',{normalize:plan=>plan});
const plan = (name,rest=20,id='a')=>({name,settings:{rest},blocks:[{id,exercises:[{name:'Squats',target:8}]}]});
const record = plan=>({name:plan.name,plan,savedAt:'2026-01-01'});
const backup = {current:plan('A'),restored:[record(plan('B')),record(plan('C'))]};

test('include the active plan and ignore duplicates with regenerated IDs',()=>{
  const imported = add([record(plan('B',20,'other'))],backup);
  assert.equal(imported.length,2);
  assert.equal(imported[0].name,'C');
  assert.equal(imported[1].name,'A');
  assert.equal(add(imported,backup).length,1);
  assert.equal(add([], {current:plan('A'),restored:[record(plan('A'))]}).length,1);
});
test('renamed copies keep both versions and are idempotent',()=>{
  const existing = [record(plan('A',45))];
  const additions = add(existing,backup);
  assert.equal(additions[2].name,'A (2)');
  assert.equal(additions[2].plan.settings.rest,20);
  assert.equal(existing[0].plan.settings.rest,45);
  assert.equal(add([...existing,...additions],backup).length,0);
});
test('never partially merge or truncate a full library',()=>{
  const existing = Array.from({length:59},(_,i)=>record(plan('Existing '+i)));
  assert.throws(()=>add(existing,backup),/limit/);
  assert.equal(existing.length,59);
});
