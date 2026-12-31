# PH Motions · Pedro Simões

O [portfólio](https://phmotions.com.br/) é estático e usa HTML, CSS e JavaScript. O GitHub Pages serve a raiz do projeto.

## Showreel

O filme está em `videos/PH-Motions.mp4`. A capa vem do primeiro quadro e as legendas opcionais estão em `videos/PH-Motions.vtt`. O MP4 só é associado ao player quando o visitante abre o filme. Os links aos capítulos em `index.html` funcionam também como links diretos com tempo inicial. Ao trocar o vídeo, revise os tempos nas duas barras, a duração, a capa e as legendas.

## Trabalhos

1. Salve o MP4, a capa JPG e a prévia curta em `videos/`. Confira os créditos.
2. Cadastre o trabalho na lista `PROJETOS` de `script.js`. Copie um cartão em `index.html` e use o mesmo identificador.
3. Inclua a página em `projetos/` com seu endereço canônico e adicione esse endereço ao `sitemap.xml`.

## Testes

Execute `node --test tests/portfolio.test.cjs` e sirva a pasta por HTTP. Confira os capítulos, o botão de legendas, o foco ao fechar o vídeo, o menu, a comparação no celular e o briefing. Teste também com movimento reduzido.

## Métricas

A página inicial carrega `analytics.js` somente após a escolha de permitir métricas. A preferência pode ser alterada no rodapé. Os testes em localhost não enviam eventos. O painel em `dashboard/` e o banco têm implantação independente. Confira o esquema efetivamente instalado antes de modificar a autenticação ou os relatórios.
