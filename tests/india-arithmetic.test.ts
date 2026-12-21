import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcile, type AuditInput} from '../src/lib/reconcile.ts';
const mk=(profile:AuditInput['settlementProfile']):AuditInput=>({
  mode:'net-metering',settlementProfile:profile,initialCredit:100,timeOfDay:false,
  periods:[{month:'2026-03',importedKwh:0,exportedKwh:0,reportedClosingCredit:100},{month:'2026-04',importedKwh:0,exportedKwh:0,reportedClosingCredit:null}],
});
test('Unverified all-India arithmetic does not silently apply West Bengal April reset',()=>{
 const x=reconcile(mk('unverified-arithmetic'));
 assert.equal(x.kind,'supported');
 assert.equal(x.rows[1].closingCredit,100);
 assert.ok(x.issues.some(n=>/DOES NOT model resets/.test(n)));
 assert.ok(x.sources.every(s=>!s.label.includes('WBERC')));
});
test('Only the West Bengal educational demonstration models an April reset',()=>{
 const x=reconcile(mk('wb-2025-monthly-demo'));
 assert.equal(x.rows[1].closingCredit,0);
 assert.ok(x.rows[1].notes.some(n=>n.includes('reset')));
});
test('Missing and unknown settlement profiles never apply the West Bengal reset',()=>{
 const missing=reconcile({...mk(undefined), settlementProfile:undefined});
 const unknown=reconcile({...mk(undefined), settlementProfile:'future-profile' as AuditInput['settlementProfile']});
 assert.equal(missing.rows[1].closingCredit,100);
 assert.equal(unknown.rows[1].closingCredit,100);
});
test('Unsupported ToD is rejected and produces no figures',()=>{
 const x=reconcile({...mk('unverified-arithmetic'),timeOfDay:true});
 assert.equal(x.kind,'unsupported');assert.equal(x.rows.length,0);
});
test('Net billing always shows monetary credit, never energy units',()=>{
 const x=reconcile({mode:'net-billing',settlementProfile:'unverified-arithmetic',initialCredit:0,timeOfDay:false,retailRate:6,feedInRate:3,periods:[{month:'2026-09',importedKwh:100,exportedKwh:300,reportedClosingCredit:null}]});
 assert.equal(x.rows[0].creditUnit,'INR');assert.equal(x.rows[0].closingCredit,300);
});
