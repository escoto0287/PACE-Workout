// Run from the repository root with node --test tests/movements.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const moves = vm.runInNewContext(fs.readFileSync('movements.js', 'utf8')+';PaceMoves');
const catalog = vm.runInNewContext('('+html.match(/const CATALOG=(.*?);/)[1]+')');
const presetNames = [...html.matchAll(/\b(?:M|move)\('([^']+)'/g)].map(match=>match[1]);
const names = new Set([...Object.values(catalog).flat(), ...presetNames, 'Squats']);
names.delete('Exercise'); // Placeholder for empty imports.

test('catalog, sample and template exercises have distinct, finite pose frames', () => {
  assert.ok(names.size >= 85);
  for(const name of names){
    const guide = moves.lookup(name);
    assert.ok(guide?.gear && guide?.cue, name);
    const poses = guide.steps.map((_,i)=>moves.diagram(guide,i));
    assert.ok(poses.length>0);
    assert.equal(new Set(poses).size, poses.length, name);
    for(const pose of poses){
      assert.match(pose,/^<svg /);
      assert.doesNotMatch(pose,/undefined|NaN|Infinity|<script|href=/);
    }
  }
});
test('common variants and imported plans resolve without guessing unknown exercises', () => {
  for(const [name,key,block] of [
    ['Dumbbell press (12–15 reps)','bench','Chest'],
    ['Dumbbell press',undefined],
    ['Cable lat pulldown (12–15 reps)','lat'],
    ['Cable triceps pushdown (10–12 reps)','cable'],
    ['Dumbbell curls (10–12 reps)','curl'],
    ['Dumbbell military press (10–12 reps)','overhead'],
    ['Forearm plank · Set 1/3','plank'],
    ['Side plank','side'],['Reverse flyes','reverse'],['Wall push-ups','wall'],
    ['Pushups','push'],['Dead hangs','hang'],['Burpees','burpee'],
    ['Sumo squat to curl',undefined],['<i>Squats</i>',undefined]
  ]) assert.equal(moves.lookup(name,block)?.key,key,name);
});
test('offline shell includes both guide assets', () => {
  const worker=fs.readFileSync('sw.js','utf8');
  for(const path of ['./movements.js','./studio.css']){
    assert.ok(html.includes(path));
    assert.ok(worker.match(/const APP_ASSETS = (.*);/)[1].includes(path));
  }
});
