import test from 'node:test';
import assert from 'node:assert/strict';
import {makeClarificationDraft,buildClarificationQuestions} from '../src/lib/clarification.ts';
import {reconcile,SAMPLE_NET_METERING} from '../src/lib/reconcile.ts';
test('Clarification request asks for source reasons and makes no allegation',()=>{
  const r=reconcile(SAMPLE_NET_METERING);
  const draft=makeClarificationDraft(r,'WBSEDCL\nBCC:other@example.com','West Bengal');
  assert.match(draft,/Request for clarification/);
  assert.match(draft,/not an allegation/);
  assert.doesNotMatch(draft,/\nBCC:other@example.com/);
  assert.ok(buildClarificationQuestions(r,'WBSEDCL','West Bengal').length>=2);
});
test('Unsupported model still produces safe questions without invented charges',()=>{
  const r=reconcile({...SAMPLE_NET_METERING,timeOfDay:true});
  const draft=makeClarificationDraft(r,'Unknown','Delhi');
  assert.match(draft,/relevant tariff order/);
  assert.doesNotMatch(draft,/you have been overcharged/i);
});
