# Relatório do projeto — Aura Acessórios

Relatório de tudo o que foi feito na loja online até 29 de dezembro de 2026.

## 1. O que é

Loja online de acessórios pessoais (relógios, óculos de sol, malas, carteiras, joias, cintos e lenços), em português, com preços em kwanzas (Kz).

- Nome: **Aura Acessórios**
- Produtos, carrinho e pagamento: **Shopify**
- Código guardado no **GitHub** (ligado pelo dono do projeto)

## 2. Decisões tomadas

| Assunto | Decisão | Porquê |
| --- | --- | --- |
| Nome da loja | Aura Acessórios | Confirmado pelo dono |
| Pagamentos | Shopify (loja nova) | Pagamento online completo; gratuito enquanto se constrói, com período de teste |
| Sugestões por inteligência artificial | Retiradas | Gastavam créditos; o dono pediu para as esquecer |
| Fotografia de abertura | Fotografia parada (não vídeo) | Escolha do dono |
| Favoritos | Guardados no aparelho do cliente | Sem contas de cliente e sem custos |
| Contas de cliente | Adiadas | Precisam de uma parte extra da plataforma, com custos a explicar antes |

## 3. O que a loja tem hoje

### Página inicial
- Fotografia grande de ponta a ponta, com o título e o botão "Ver a coleção" por cima.
- Faixa de atalhos para cada categoria.
- Quatro produtos em destaque.
- Dois blocos de história (Joias e Malas), cada um com fotografia grande, frase curta e ligação para a categoria.

### Topo e rodapé (em todas as páginas)
- Faixa de aviso por cima de tudo ("Nova coleção já disponível").
- Menu com as categorias (em linha no computador, num menu lateral no telemóvel).
- Lupa de pesquisa, coração dos favoritos com contador e saco do carrinho com contador.
- Rodapé com as ligações principais.

### Loja (`/produtos`)
- Pesquisa por palavras (encontra "oculos" mesmo escrito sem acento).
- Filtro por categoria e por preço (até 20 000 Kz, 20 000–50 000 Kz, mais de 50 000 Kz).
- Ordenação: em destaque, preço mais baixo, preço mais alto, nome (A–Z).
- Contagem de artigos e botão "Limpar filtros".
- As escolhas ficam no endereço da página, por isso podem ser partilhadas.

### Página de produto (`/produto/...`)
- Fotografias, preço, descrição e escolha de tamanho quando existe (por exemplo, o Cinto Duna em S/M/L).
- Botão "Adicionar ao carrinho" e coração de favoritos.

### Favoritos (`/favoritos`)
- Lista dos produtos guardados com o coração, do mais recente para o mais antigo.
- Ficam guardados no telemóvel/computador do cliente; não passam de um aparelho para outro.

### Carrinho e pagamento
- Painel lateral com artigos, quantidades e total.
- O carrinho mantém-se ao fechar e reabrir a página.
- O botão de pagamento abre o pagamento seguro do Shopify.

## 4. Produtos de exemplo

Estes oito artigos, os preços e as fotografias são **exemplos criados para a montagem** e devem ser substituídos pelos reais.

| Produto | Categoria | Preço |
| --- | --- | --- |
| Relógio Solis | Relógios | 85 000 Kz |
| Mala de Ombro Luanda | Malas | 68 000 Kz |
| Óculos de Sol Maré | Óculos | 32 000 Kz |
| Carteira Âmbar | Carteiras | 24 000 Kz |
| Cinto Duna (S/M/L) | Cintos | 21 000 Kz |
| Colar Lua | Joias | 18 500 Kz |
| Lenço Kianda | Lenços | 15 000 Kz |
| Brincos Brisa | Joias | 12 000 Kz |

As fotografias da página inicial (abertura e blocos de história) também foram criadas para a montagem.

## 5. Histórico

1. **Criação da loja** — ligação ao Shopify, oito produtos de exemplo, página inicial, loja, página de produto, carrinho e pagamento.
2. **Ligação ao GitHub** — feita pelo dono; cada alteração passa automaticamente para o repositório.
3. **Sugestões por inteligência artificial** — acrescentadas e depois retiradas a pedido, por causa do custo.
4. **Comparação com os sites da Nike e da Zegna** — levantamento do que faltava à nossa loja.
5. **Melhorias inspiradas nesses sites** — fotografia de abertura grande, blocos de história, novo menu com categorias, pesquisa, filtros, ordenação, contagem de artigos e favoritos.
6. **Comentários no código e este relatório.**

## 6. Como o código está organizado

| Pasta / ficheiro | O que contém |
| --- | --- |
| `src/routes/` | As páginas: `index.tsx` (início), `produtos.tsx` (loja), `produto.$handle.tsx` (produto), `favoritos.tsx`, `__root.tsx` (moldura comum) |
| `src/components/` | Peças reutilizadas: topo, rodapé, cartão de produto, carrinho, botão de favoritos |
| `src/lib/shopify.ts` | Ligação ao Shopify (produtos) |
| `src/lib/catalogue.ts` | Regras de pesquisa, filtros e ordenação |
| `src/lib/money.ts` | Formatação de preços em kwanzas |
| `src/stores/` | Carrinho (`cartStore.ts`) e favoritos (`favoritesStore.ts`) |
| `src/assets/` | Ligações às fotografias da página inicial |
| `src/styles.css` | Cores e tipos de letra |
| `src/test/` | Verificações automáticas das regras (preços, filtros, favoritos) |

Os ficheiros têm comentários em português a explicar para que serve cada parte.

## 7. O que falta

- Substituir os produtos, preços e fotografias de exemplo pelos reais.
- Configurar pagamentos e envios no painel do Shopify.
- Publicar a loja.
- Ideias ainda por decidir: páginas de informação (sobre nós, contactos, envios e devoluções), botão de WhatsApp, "também pode gostar" na página de produto, contas de cliente.

## 8. Custos

- A loja Shopify é gratuita enquanto se constrói; o plano pago só é necessário depois do período de teste.
- A loja não usa inteligência artificial, por isso não gasta créditos ao ser visitada.
- As três fotografias novas da página inicial custaram cerca de 0,4 créditos no total.
