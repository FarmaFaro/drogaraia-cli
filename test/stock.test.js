import test from 'node:test';
import assert from 'node:assert/strict';
import {stockQuantity, getStoreDirectory, LOGOTYPE} from '../src/index.js';

test('preserves unknown and explicit zero for the requested SKU',()=>{
  const row={stocks:[{sku:20485,quantity:0},{sku:25587,quantity:4}]};
  assert.equal(LOGOTYPE,'RAIA');
  assert.equal(stockQuantity(row,'20485'),0);
  assert.equal(stockQuantity(row,'25587'),4);
  assert.equal(stockQuantity(row,'9'),null);
});

test('a bairro mismatch falls back within city and state',async()=>{
  const stores=['RS','SP'].map((regionId,id)=>({id,address:{regionId,cityName:'Porto Alegre',neighborhood:'Centro'}}));
  const result=await getStoreDirectory({zipcode:'12345678'},{
    read:async()=>stores,addressFor:async()=>({locationName:'Porto Alegre',ufSg:'RS',neighborhoodName:'Centro Histórico'})
  });
  assert.equal(result.scope,'city');
  assert.deepEqual(result.stores.map(s=>s.id),[0]);
});
