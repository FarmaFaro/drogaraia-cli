# drogaraia-cli

Consulta de produtos da Droga Raia. Requer Node.js 20+ e curl.

    npm install -g github:FarmaFaro/drogaraia-cli
    drogaraia search paracetamol --limit 5
    drogaraia product 20485 --json

O preço do índice é de referência. O campo EAN identifica a embalagem. A consulta direta preserva a posição de cada SKU e devolve null para um código ausente.

    import {getProductsBySku} from 'drogaraia-cli';
    const [produto] = await getProductsBySku(['20485']);

Execute os testes locais com npm test. Os exemplos acima consultam o catálogo real.

## Estoque, informações e planejamento

    drogaraia info 20485
    drogaraia stores --cep "$CEP"
    drogaraia stock 20485 --cep "$CEP" --min-qty 2
    drogaraia stock 20485 --cep "$CEP" --store nearest --all
    drogaraia compare 20485 --cep "$CEP"
    drogaraia plan 20485 25587 --cep "$CEP" --quantity A=2

Informe um CEP para a consulta ou use --lat e --lon. O diretório por CEP prioriza o bairro e recorre ao município quando a grafia dos bairros diverge. As distâncias são em linha reta. O estoque informa unidades por SKU e filial da bandeira RAIA. Uma loja fora da janela permanece desconhecida. Após uma janela inicial de zeros explícitos, --expand consulta até 25 km e sinaliza cobertura parcial quando faltam coordenadas. O plano usa preços de referência e saldos informados; o horário em que toda a cesta estará pronta exige uma cotação de retirada.

Todos os comandos aceitam --json e --help. Códigos de saída: 0 sucesso, 1 uso inválido, 2 falha na consulta, 3 sem correspondência completa. A biblioteca também exporta getStoreDirectory, compareProducts, planPurchase e getMedicationInfo.

Validação real em Porto Alegre, 01/12/2026: o binário instalado do tarball encontrou 28 filiais com pelo menos três caixas do SKU 20485. A consulta por coordenadas devolveu 29 filiais. O plano para dois SKUs, incluindo duas caixas do primeiro, devolveu complete. Para repetir, execute os exemplos com um CEP comercial da região e confira o SKU, a bandeira e as quantidades. Valores e saldos mudam.
