# PH Motions

Portfólio estático de Pedro Simões, publicado em [phmotions.com.br](https://phmotions.com.br/). O site usa HTML, CSS e JavaScript e pode ser servido pelo GitHub Pages.

## Estrutura

- `index.html` contém a abertura, os cartões, a comparação, os serviços e o contato.
- `style.css` e `portfolio-updates.css` contêm a identidade visual e os ajustes responsivos.
- `script.js` cuida da navegação, do player e do briefing. GSAP, ScrollTrigger e Lenis são opcionais para as animações.
- `portfolio-updates.js` controla a seleção rápida, a comparação no celular e as preferências de métricas.
- `projetos/` contém as páginas individuais, incluídas no `sitemap.xml`.
- `analytics-config.js` e `analytics.js` configuram a coleta opcional no Supabase. O painel fica em `dashboard/`.
- `supabase/` contém o esquema inicial e a migração de alinhamento das métricas.

## Desenvolvimento

Com Node.js instalado, execute os testes locais sem acesso ao banco.

```sh
node --test tests
```

Para conferir a aparência e os fluxos, sirva a pasta do projeto com um servidor HTTP local. Teste o menu, o FAQ, os vídeos, a comparação, a seleção rápida, o briefing e as preferências de privacidade. Confira também a navegação por teclado e a preferência por movimento reduzido. A coleta não é enviada em `localhost`, `127.0.0.1` ou `file:`.

## Adicionar um projeto

1. Coloque o vídeo completo, a capa e uma prévia curta otimizada em `videos/`. Confira os direitos e créditos do material.
2. Adicione o projeto a `PROJETOS` em `script.js` com identificador único, formato, caminhos e descrição.
3. Inclua o cartão estático em `index.html` e a página em `projetos/`. Atualize o mapa do site.
4. Se o projeto fizer parte da seleção rápida, ajuste os trechos em `portfolio-updates.js`. Os tempos atuais são configuráveis e devem ser revisados assistindo aos arquivos.
5. Confira os links e a reprodução em celular e computador. Adicione legendas selecionáveis quando houver arquivos de legenda revisados.

## Métricas e painel

A medição começa após a escolha de permitir métricas. O visitante pode mudar a preferência no rodapé. A chave publicável do Supabase pode ficar no navegador. Nunca use uma chave secreta ou `service_role` no site.

O painel usa Supabase Auth por e-mail e senha e a lista `analytics_admins`. O login antigo do painel é incompatível com este fluxo. Antes de publicar a versão, prepare e teste o banco e o usuário administrador em um ambiente de homologação.

1. Faça backup e confira as tabelas, políticas e funções já instaladas. Em uma instalação nova, execute `supabase/schema.sql` uma vez. Em instalações existentes, compare o esquema antes de aplicar qualquer alteração.
2. Aplique `supabase/migrations/20261231_analytics_alignment.sql` depois do esquema inicial. A migração preserva os eventos e restringe novas inserções. Revise políticas adicionais existentes, pois políticas permissivas podem ampliar o acesso.
3. Crie o usuário em Authentication no Supabase e inclua seu e-mail na lista de administradores. Use o e-mail real no lugar do exemplo abaixo.

```sql
insert into public.analytics_admins (email)
values ('seu-email-de-login@exemplo.com')
on conflict (email) do nothing;
```

4. Confira a URL e a chave publicável em `analytics-config.js` e nas duas páginas do painel. Entre com o usuário autorizado e verifique os relatórios. Teste também um usuário sem acesso.
5. Publique os arquivos do site após validar a coleta em homologação. Se houver problemas, reverta a versão do site e avalie a migração com o backup antes de alterar o banco.

A validação de campos no banco reduz entradas inválidas. Inserções públicas ainda podem ser abusadas. Para produção, avalie um endpoint de coleta com limitação de frequência e monitoramento. Defina também a retenção e revise o aviso de privacidade e a base legal aplicável.
