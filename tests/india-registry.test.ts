import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (name: string) => JSON.parse(fs.readFileSync(path.join(root,'data/registry',name),'utf8'));

test('All 28 states and 8 union territories are selectable without pretending regulatory approval', () => {
  const data = read('regions.json');
  assert.equal(data.regions.length,36);
  assert.equal(data.regions.filter((x:{kind:string})=>x.kind==='state').length,28);
  assert.equal(data.regions.filter((x:{kind:string})=>x.kind==='union-territory').length,8);
  assert.equal(new Set(data.regions.map((r:{id:string})=>r.id)).size,36);
  assert.equal(data.regions.some((x:{id:string})=>x.id==='west-bengal'),true);
  assert.equal(data.regions.every((x:{regulatoryCoverage:string})=>x.regulatoryCoverage!=='certified'),true);
});

test('every selectable location has a directory record and safe manual fallback', () => {
  const data = read('regions.json');
  const discoms = read('discoms.json');
  const ids = new Set(discoms.entries.map((x:{regionId:string})=>x.regionId));
  for (const region of data.regions) {
    assert.equal(ids.has(region.id), true, `missing directory entry for ${region.id}`);
    const entry = discoms.entries.find((x:{regionId:string})=>x.regionId===region.id);
    assert.ok(entry.suggestions.length >= 1);
    assert.equal(new Set(entry.suggestions).size, entry.suggestions.length, `duplicate provider suggestion for ${region.id}`);
  }
});
test('Profiles declare a non-verified default and preserve primary source provenance', () => {
  const data=read('policy-profiles.json');
  assert.equal(data.profiles[0].regionId,'*');
  assert.equal(data.profiles[0].status,'illustrative-only');
  assert.equal(data.profiles[0].fiscalReset,'not-modeled');
  assert.equal(data.profiles[1].regionId,'west-bengal');
  for(const profile of data.profiles){
    assert.ok(profile.sourceIds.length>0);
    for(const id of profile.sourceIds) assert.ok(data.sources.some((x:{id:string,url:string})=>x.id===id&&x.url.startsWith('https://')));
  }
});
test('Synthetic samples are not mislabeled as official bills', () => {
  const data=read('synthetic-cases.json');
  assert.match(data.notice,/Fictional/);
  assert.equal(data.cases.length>=2,true);
  assert.ok(data.cases.every((x:{periods:unknown[]})=>x.periods.length>=2));
});
test('KPI targets disclose that they are not measurements', () => {
  const data=read('kpi-definitions.json');
  assert.equal(data.targetsAreProposals,true);
  assert.ok(data.metrics.length>=7);
  assert.ok(data.metrics.every((x:{measure:string})=>x.measure.length>4));
});
