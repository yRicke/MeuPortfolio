# Redesign do portfólio de Henrique Vieira

## Objetivo

Elevar **todo o portfólio público** ao nível de acabamento das referências premiadas no Awwwards. A direção de arte, a qualidade do conteúdo e o cuidado com a interação precisam aparecer desde a primeira tela até os detalhes de projeto, o contato, o rodapé e as telas de erro. A visita deve ter ritmo próprio no desktop e no celular.

### Requisitos

- Usar a paleta atual do portfólio. O ponto de partida são os tokens de `static/css/main.css`, incluindo o fundo `#18131f`, o lilás `#b18bc8` e o texto `#f4eff7`. A distribuição das cores pode mudar.
- Preservar o desenho e os arquivos originais das versões da marca HV. Tamanho, posição e espaço ao redor da marca fazem parte da nova composição.
- Manter **Início**, **Projetos** e **Sobre** na home e na navegação, com as âncoras `#inicio`, `#projetos` e `#sobre`.
- Reunir todos os projetos em **Projetos**, com links para os detalhes existentes. O Início aponta para a galeria e o Sobre abriga o contato.

## Referências

**Arc Marumo como referência de interação em Projetos.** O item central se torna a escolha principal. As capas se movem em profundidade, as setas do teclado mudam a seleção e Enter abre o projeto central. Use essa relação entre **selecionar, ver e abrir** para estudar a galeria. Desenvolva a linguagem visual do HV a partir da marca e dos trabalhos do Henrique. [Site do Arc Marumo](https://www.arcmarumo.com/) · [Carrossel no Awwwards](https://www.awwwards.com/inspiration/vhs-tape-slider-arcs-portfolio)

**Awwwards como régua para o site inteiro.** Use os quatro critérios como guia de revisão. Design (40%) entra na tipografia, na composição e no tratamento das imagens. Usabilidade (30%) entra na navegação e nas ações em qualquer tela. Criatividade (20%) entra na ideia que dá identidade ao portfólio, da abertura aos cases. Conteúdo (10%) entra na apresentação, na biografia e na qualidade dos relatos de cada projeto. [Critérios na avaliação do Arc's Portfolio](https://www.awwwards.com/sites/arcs-portfolio)

## Plano de execução

### 1. Escolher uma direção de arte para o site inteiro

1. Levantar as capas, descrições e materiais disponíveis, além de como a marca HV aparece na home e nos detalhes. Buscar ideias na trajetória do Henrique e nas diferenças entre os trabalhos.
2. Explorar três direções realmente distintas. Em cada uma, mostrar como a mesma ideia ganha forma no Início, em Projetos, no Sobre e dentro de um case. Comparar também como a composição e a interação se adaptam ao celular. Escolher a mais forte e seguir com ela na mesma execução.
3. Definir tipografia, grade, espaçamento, tratamento de imagem, tom dos textos e ritmo das transições. Usar essa base para dar coerência às páginas e permitir que cada seção tenha uma composição e um momento próprios.

### 2. Desenhar a jornada pública completa

| Parte da experiência | Experiência desejada |
| --- | --- |
| **Início** | Uma primeira tela com personalidade própria, nome e atuação legíveis, marca HV integrada à composição e um caminho claro para o trabalho. Rever o preloader, as órbitas e a inclinação de acordo com a nova direção. |
| **Projetos** | Uma única galeria que dê protagonismo às capas reais e deixe claro como explorar e abrir cada projeto. O título e o contexto ajudam a pessoa a escolher. Um índice na própria seção pode facilitar saltos diretos quando a coleção crescer. |
| **Sobre** | Dar à biografia uma composição própria, com texto que ligue a trajetória ao trabalho apresentado. Usar o retrato se ele servir à direção de arte. Fechar a visita com e-mail e redes fáceis de encontrar. |
| **Detalhes dos projetos** | Tratar cada detalhe como um case completo, com entrada bem composta, imagens legíveis, contexto e uma saída clara para voltar à galeria ou visitar o projeto. |
| **Navegação, rodapé e telas de erro** | Dar à navegação as mesmas decisões tipográficas e de interação da home. Compor o rodapé como encerramento da experiência e levar a linguagem do site às telas de erro, com um caminho fácil de volta ao Início. |

### 3. Prototipar o percurso e refinar as interações

- Montar um protótipo da home inteira e de um case, em desktop e celular. Revisar a passagem entre as seções, a navegação e o encerramento. Na galeria, usar três capas reais para testar **selecionar um projeto, abrir o detalhe e voltar ao item escolhido**.
- Experimentar uma capa principal com os vizinhos parcialmente visíveis. Se uma galeria com índice e prévia maior valorizar mais o material, seguir com essa abordagem. Uma lista ou um trilho navegável devem continuar disponíveis sem JavaScript.
- Garantir toque e botões visíveis de anterior e próximo. No desktop, experimentar arraste e setas com foco dentro da galeria. A rolagem vertical continua levando ao Sobre em qualquer ponto da coleção. Com movimento reduzido, preservar as mesmas ações por meio de trocas diretas.
- Refinar a abertura do case tanto para quem vem da galeria quanto para quem acessa o link direto. Aproveitar o título, a galeria e a descrição já cadastrados. Dar espaço ao problema, à contribuição do Henrique e ao resultado quando houver informação para isso. Usar a URL pública quando cadastrada.

### 4. Integrar ao Django e validar

- A home já renderiza `Projeto` no servidor por `app/views.py` e `app/templates/index.html`. Respeitar a ordenação editável do catálogo e usar o projeto em destaque como seleção inicial se isso funcionar na nova composição.
- A galeria atual usa uma seção fixada por GSAP ScrollTrigger no desktop e rolagem horizontal com encaixe no celular. O código em `static/js/site.js` e os estilos em `static/css/main.css` são pontos de intervenção. Uma base de HTML e CSS com JavaScript para seleção e efeitos permite testar a interação em etapas.
- Usar `app/templates/detalhe_projeto.html` para dar continuidade visual aos cases e manter as URLs de projeto. Conferir os atalhos de edição e a navegação autenticada, já que a home e o painel compartilham estilos e componentes.
- Revisar a home inteira, um case por link direto e a tela 404 em celular e desktop. Registrar capturas que cubram as três seções, os detalhes e o encerramento. Conferir leitura, contraste, foco, navegação por toque e teclado, movimento reduzido, retorno do case e chegada ao contato. Cobrir os estados de zero, um e vários projetos, inclusive projeto sem capa.
- Fazer uma última leitura da visita inteira pelos critérios de design, usabilidade, criatividade e conteúdo. Verificar se a primeira tela apresenta o Henrique, se os projetos ficam fáceis de explorar e se o Sobre, os cases e as telas secundárias receberam o mesmo cuidado visual.
- Medir a home e um case com Lighthouse móvel. Priorizar a mídia visível na primeira tela, adiar as capas fora de vista e corrigir os principais gargalos encontrados. Rodar os testes existentes de Django e JavaScript pertinentes às mudanças.

## Prompt para o GPT 6.3 Astra

> Redesenhe e implemente **todo o meu portfólio público** com o nível de acabamento de um site digno de Awwwards. Essa régua vale para a primeira tela, a navegação, as três seções, os detalhes dos projetos, as transições, o contato, o rodapé e as telas de erro. Leia `docs/plano-redesign-portfolio.md` e explore o conteúdo existente. Use o carrossel do Arc Marumo como referência de interação para a seção Projetos. Crie uma direção de arte própria para o site, a partir da minha marca e do meu trabalho como desenvolvedor full-stack.
>
> Preserve a paleta atual, os logos HV exatamente como estão e as seções Início, Projetos e Sobre. Reúna todos os projetos na seção Projetos, com os dados reais do Django e as rotas de detalhe existentes. Você tem liberdade para redesenhar tipografia, layout, navegação, capas, transições e detalhes dos cases.
>
> Explore três direções criativas para o site inteiro. Escolha a que mais valoriza minha trajetória e os trabalhos e implemente-a de ponta a ponta. Quero ser surpreendido pela composição do Início, pelo jeito de explorar os projetos, pela leitura dos cases e por como a visita termina no Sobre. Trate o celular como parte da direção de arte desde o início. Se uma solução diferente de carrossel expuser melhor os trabalhos, use-a.
>
> Valide a jornada completa em desktop e celular, da primeira tela ao contato, passando pelo detalhe do projeto, o retorno à galeria e a tela 404. Confira teclado e movimento reduzido. Mostre capturas da experiência nas duas telas, resuma a direção escolhida e registre os testes que conseguiu rodar. Siga a instrução do repositório para commits convencionais em português.
