# PH Motions · Pedro Simões

O [portfólio](https://phmotions.com.br/) é estático e usa HTML, CSS e JavaScript. O GitHub Pages serve a raiz do projeto.

## Vídeo de apresentação

Fica logo abaixo da capa. O arquivo em Full HD é `videos/PH-Motions-v7.mp4`; no celular, no modo leve e em rede lenta entra `videos/PH-Motions-v7-720.mp4`. A prévia muda é `videos/PH-Motions-v7-preview.mp4`, a imagem é `videos/PH-Motions-v7-capa-*.webp` e as legendas estão em `videos/PH-Motions-v7.vtt`. O vídeo roda em loop. Ao trocar o vídeo, refaça esses arquivos e revise os tempos nas duas barras de `index.html`.

## Trabalhos

1. Salve em `videos/` o MP4, a capa (JPG e WebP) e a prévia curta. Faça também a versão `-leve.mp4` (540p) e inclua o identificador em `COM_LEVE`, no `script.js`. Confira os créditos.
2. Cadastre o trabalho na lista `PROJETOS` de `script.js`. Copie um cartão em `index.html` e use o mesmo identificador. Verticais ficam em `.obras` e horizontais em `.obras-h`. Outros vídeos do mesmo cliente entram em `MAIS_DO_CLIENTE`.
3. Inclua a página em `projetos/` com seu endereço canônico e adicione esse endereço ao `sitemap.xml`.

## Testes

Execute `node --test tests/portfolio.test.cjs` e sirva a pasta por HTTP. Confira os capítulos, o botão de legendas, o foco ao fechar o vídeo, o menu, a comparação no celular e o briefing. Teste também com movimento reduzido.

## Métricas

A página inicial carrega `analytics.js` somente após a escolha de permitir métricas. A preferência pode ser alterada no rodapé. Os testes em localhost não enviam eventos. O painel em `dashboard/` e o banco têm implantação independente. Confira o esquema efetivamente instalado antes de modificar a autenticação ou os relatórios.
