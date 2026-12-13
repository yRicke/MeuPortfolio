# Redesign do portfólio de Henrique Vieira

## Objetivo

Criar uma nova direção visual para o portfólio, com um gesto de navegação que dê identidade à seção de projetos. A primeira tela deve apresentar Henrique e sua atuação. A visita deve passar naturalmente dessa apresentação para o trabalho e terminar em um convite claro para conversar.

### Requisitos

- Usar a paleta atual do portfólio. O ponto de partida são os tokens de `static/css/main.css`, incluindo o fundo `#18131f`, o lilás `#b18bc8` e o texto `#f4eff7`. A distribuição das cores pode mudar.
- Preservar o desenho e os arquivos originais das versões da marca HV. Tamanho, posição e espaço ao redor da marca fazem parte da nova composição.
- Manter **Início**, **Projetos** e **Sobre** na home e na navegação, com as âncoras `#inicio`, `#projetos` e `#sobre`.
- Reunir todos os projetos em **Projetos**, com links para os detalhes existentes. O Início aponta para a galeria e o Sobre abriga o contato.

## O que aproveitar da referência

No Arc Marumo, o item central se torna a escolha principal. As capas se movem em profundidade, as setas do teclado mudam a seleção e Enter abre o projeto central. O carrossel tem uma linguagem visual que atravessa o site inteiro. É essa relação entre **selecionar, ver e abrir** que vale trazer para o HV. A embalagem e o movimento devem nascer dos trabalhos do Henrique. [Site do Arc Marumo](https://www.arcmarumo.com/) · [Carrossel no Awwwards](https://www.awwwards.com/inspiration/vhs-tape-slider-arcs-portfolio) · [Análise visual da galeria](https://www.landing.love/sites/arcmarumo/)

A referência foi **Site of the Day**. Use a própria avaliação como régua para a revisão final. Design (40%) cobra uma direção visual coerente. Usabilidade (30%) pede navegação clara em qualquer tela. Criatividade (20%) aparece na maneira de apresentar os trabalhos. Conteúdo (10%) depende da qualidade das capas, dos textos e dos cases reais. [Avaliação do Arc's Portfolio no Awwwards](https://www.awwwards.com/sites/arcs-portfolio)

## Plano de execução

### 1. Escolher a direção visual

1. Levantar as capas e descrições existentes, além de como a marca HV aparece na home e no detalhe. Identificar quais projetos funcionam bem como primeira impressão.
2. Propor três direções com diferenças visíveis de composição, tipografia e interação. Descrever como cada proposta se comportaria no celular. Escolher a mais forte e seguir com ela na mesma execução.
3. Definir um momento característico do site e uma hierarquia tipográfica que sustentem as três seções. Como ponto de partida opcional, imaginar uma bancada de trabalho em que selecionar um projeto traz para perto uma captura real e uma pista de como o sistema funciona. O repertório de Django, automação e robótica pode inspirar uma ideia mais pessoal.

### 2. Desenhar as três seções

| Seção | Experiência desejada |
| --- | --- |
| **Início** | Nome e atuação fáceis de ler, marca HV integrada à composição e um atalho claro para explorar os projetos. Rever o preloader, as órbitas e a inclinação de acordo com a nova direção. A apresentação deve estar disponível desde a primeira tela. |
| **Projetos** | Uma galeria centralizada com o trabalho ativo em destaque, um indício dos vizinhos e um link visível para abrir o case. Título, breve contexto e posição na coleção acompanham a seleção. Um índice na mesma seção pode facilitar saltos diretos quando a coleção crescer. |
| **Sobre** | Apresentação curta e pessoal que ligue a trajetória aos trabalhos. Aproveitar o retrato se ele servir à composição. Integrar e-mail e redes ao encerramento da página. |

### 3. Prototipar a galeria e levar a direção aos cases

- Começar com três capas reais, em desktop e celular. Testar **selecionar um projeto, abrir o detalhe e voltar ao item escolhido** antes de aplicar os efeitos ao catálogo inteiro.
- Experimentar uma capa principal com os vizinhos parcialmente visíveis. Se uma galeria com índice e prévia maior valorizar mais o material, seguir com essa abordagem. Uma lista ou um trilho navegável devem continuar disponíveis sem JavaScript.
- Garantir toque e botões visíveis de anterior e próximo. No desktop, experimentar arraste e setas com foco dentro da galeria. A rolagem vertical continua levando ao Sobre em qualquer ponto da coleção. Com movimento reduzido, preservar as mesmas ações por meio de trocas diretas.
- Refinar a abertura do case como continuação da seleção. Aproveitar o título, a galeria e a descrição já cadastrados. Dar espaço ao problema, à contribuição do Henrique e ao resultado quando houver informação para isso. Usar a URL pública quando cadastrada.

### 4. Integrar ao Django e validar

- A home já renderiza `Projeto` no servidor por `app/views.py` e `app/templates/index.html`. Respeitar a ordenação editável do catálogo e usar o projeto em destaque como seleção inicial se isso funcionar na nova composição.
- A galeria atual usa uma seção fixada por GSAP ScrollTrigger no desktop e rolagem horizontal com encaixe no celular. O código em `static/js/site.js` e os estilos em `static/css/main.css` são pontos de intervenção. Uma base de HTML e CSS com JavaScript para seleção e efeitos permite testar a interação em etapas.
- Usar `app/templates/detalhe_projeto.html` para dar continuidade visual aos cases e manter as URLs de projeto. Conferir os atalhos de edição e a navegação autenticada, já que a home e o painel compartilham estilos e componentes.
- Abrir a home e um case em celular e desktop e registrar capturas de ambos. Conferir leitura, contraste, foco, navegação por toque e teclado, movimento reduzido, retorno do case e rolagem até o Sobre. Cobrir os casos de zero, um e vários projetos, inclusive projeto sem capa.
- Medir a home e um case com Lighthouse móvel. Priorizar a mídia visível na primeira tela, adiar as capas fora de vista e corrigir os principais gargalos encontrados. Rodar os testes existentes de Django e JavaScript pertinentes às mudanças.

## Prompt para o GPT 6.3 Astra

> Redesenhe e implemente a experiência pública do meu portfólio neste repositório. Leia `docs/plano-redesign-portfolio.md`, explore os projetos e os arquivos existentes e use o Arc Marumo como referência para a experiência de escolher e abrir projetos. Quero uma direção original que faça sentido para Henrique Vieira, desenvolvedor full-stack com trabalhos em produtos digitais, automação e robótica. Use o Awwwards como régua de composição, interação, usabilidade e conteúdo.
>
> Preserve a paleta atual, os logos HV exatamente como estão e as seções Início, Projetos e Sobre. Reúna todos os projetos na seção Projetos, com os dados reais do Django e as rotas de detalhe existentes. Você tem liberdade para redesenhar tipografia, layout, navegação, capas, transições e detalhes dos cases.
>
> Explore três direções criativas brevemente. Escolha a que mais valoriza meus trabalhos e implemente-a de ponta a ponta. Quero uma interação com personalidade que funcione também no toque. Se uma solução diferente de carrossel expuser melhor os trabalhos, experimente e use a mais forte. Use os projetos e o conteúdo existentes para dar substância à proposta.
>
> Valide a home e um case em desktop e celular, incluindo teclado, movimento reduzido e retorno à seleção. Mostre capturas, resuma a direção escolhida e registre os testes que conseguiu rodar. Siga a instrução do repositório para commits convencionais em português.
