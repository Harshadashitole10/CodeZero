import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, generatePlan, resolvePlan, executePlan } from './engine.js';

test('safe logging plan executes with only producer scope',()=>{
 const p=generatePlan('Add console debug log inside login handler',initialState().locks);
 assert.equal(p.status,'ready');assert.equal(p.affected.length,0);
 assert.equal(executePlan(p).log.paths.length,1);
});
test('breaking plan blocks until expanded',()=>{
 const p=generatePlan('Refactor login API to return user.id instead of userId',initialState().locks);
 assert.equal(p.affected.length,3);assert.throws(()=>executePlan(p));
 const expanded=resolvePlan(p,'expand',false);
 assert.equal(executePlan(expanded).log.paths.length,5);
});
test('locked contracts require approval and adapter preserves scope',()=>{
 const p=generatePlan('Rename userId to user.id',{'backend-api/authController.ts':true});
 assert.throws(()=>resolvePlan(p,'override',false));
 assert.throws(()=>resolvePlan(p,'expand',false));
 assert.equal(executePlan(resolvePlan(p,'adapter',true)).log.paths.length,2);
});
test('unsupported instructions fail clearly',()=>{
 assert.throws(()=>generatePlan('Delete the database',{}));
 assert.throws(()=>generatePlan('',{}));
});
