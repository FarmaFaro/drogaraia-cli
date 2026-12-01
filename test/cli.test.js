import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const executable=fileURLToPath(new URL('../bin/drogaraia.js',import.meta.url));
test('help identifies the retailer and catalog commands',()=>{
  const run=spawnSync(process.execPath,[executable,'--help'],{encoding:'utf8'});
  assert.equal(run.status,0);
  assert.match(run.stdout,/drogaraia product/);
});
test('invalid page is a usage error',()=>{
  const run=spawnSync(process.execPath,[executable,'search','paracetamol','--page','0']);
  assert.equal(run.status,1);
});
