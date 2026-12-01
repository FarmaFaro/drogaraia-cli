#!/usr/bin/env node
import {parseArgs} from 'node:util';
import {searchProducts, getProductsBySku} from '../src/index.js';

const help = 'drogaraia search <termo> [--page N] [--limit N] [--json]\ndrogaraia product <sku>... [--json]';
async function main([command, ...args]) {
  if (command === '--help' || args.includes('--help')) { console.log(help); return 0; }
  const {values, positionals} = parseArgs({args, allowPositionals:true, options:{
    json:{type:'boolean'}, page:{type:'string',default:'1'}, limit:{type:'string',default:'20'}
  }});
  if (!['search','product'].includes(command) || !positionals.length) { console.error(help); return 1; }
  const page = Number(values.page), limit = Number(values.limit);
  if (![page,limit].every(n=>Number.isSafeInteger(n)&&n>0)) { console.error('Página e limite devem ser inteiros positivos.'); return 1; }
  const result = command === 'product' ? await getProductsBySku(positionals) :
    await searchProducts(positionals.join(' '), {page:page-1,hitsPerPage:limit});
  const rows = Array.isArray(result) ? result : result.hits;
  if (values.json) console.log(JSON.stringify(result));
  else for (const row of rows.filter(Boolean)) console.log([row.sku,row.name,row.eanCode,row.price].join('\t'));
  return rows.some(Boolean) ? 0 : 3;
}
main(process.argv.slice(2)).then(code=>{process.exitCode=code;}).catch(error=>{
  console.error(error.message);process.exitCode=error.code?.startsWith('ERR_PARSE_ARGS')?1:2;
});
