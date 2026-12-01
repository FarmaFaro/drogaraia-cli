# drogaraia-cli

Consulta de produtos da Droga Raia. Requer Node.js 20+ e curl.

    npm install -g github:FarmaFaro/drogaraia-cli
    drogaraia search paracetamol --limit 5
    drogaraia product 20485 --json

O preço do índice é de referência. O campo EAN identifica a embalagem. A consulta direta preserva a posição de cada SKU e devolve null para um código ausente.

    import {getProductsBySku} from 'drogaraia-cli';
    const [produto] = await getProductsBySku(['20485']);

Execute os testes locais com npm test. Os exemplos acima consultam o catálogo real.
