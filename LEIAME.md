# Sistema de inscrição e credenciamento

Duas páginas estáticas e um banco no Supabase:

| Arquivo | Para quem | O que faz |
|---|---|---|
| `index.html` | Público | Formulário de inscrição com escolha de 1 entre 3 oficinas (com limite de vagas), gera o QR code e permite recuperá-lo depois |
| `credenciamento.html` | Equipe (com PIN) | Lê o QR pela câmera do celular, libera a retirada **uma única vez** e tem um painel com a lista, os números por oficina e a exportação em CSV |
| `config.js` | Você | Nome, data e local do evento, chaves do Supabase |
| `supabase.sql` | Você | Cria tabelas e funções; aqui ficam as oficinas, as vagas e o PIN |

## Testar agora (modo demonstração)

Sem configurar nada, abra `index.html` num servidor local (`python3 -m http.server` na pasta) e use `credenciamento.html` com o PIN **1234**. Os dados ficam só no navegador, então isso serve apenas para testar.

## Colocar no ar

1. **Supabase.** Crie um projeto (o plano gratuito basta). Abra `supabase.sql` e ajuste no final as três oficinas (nome, descrição, vagas) e o **PIN da equipe** (use algo longo, por exemplo `credenciamento-semana-ater-2026`). Cole o arquivo no **SQL Editor** e clique em **Run**. Você pode rodar de novo sempre que mudar oficinas ou PIN, porque nada é apagado.
2. **config.js.** Preencha nome, data e local do evento. Em *Project Settings → API* (ou *API Keys*), copie a **URL do projeto** e a chave **pública** (`anon` ou `sb_publishable_…`) para `SUPABASE_URL` e `SUPABASE_KEY`. **Nunca** use a `service_role`/secret.
3. **Publicar.** Suba a pasta para um repositório no GitHub, **menos o `supabase.sql`**, que contém o PIN da equipe e não pode ficar num repositório público, e ative o **GitHub Pages** (Settings → Pages → branch `main`, pasta raiz). Links:
   - Inscrição: `https://SEU-USUARIO.github.io/REPO/`
   - Equipe: `https://SEU-USUARIO.github.io/REPO/credenciamento.html` (não divulgue)

   A câmera só funciona em **https**, e o GitHub Pages já serve assim.

## No dia do evento

- Cada pessoa da equipe abre `credenciamento.html` no celular, informa o próprio nome e o PIN e toca em **Ligar câmera**.
- **Tela verde**: entregar o material. **Tela vermelha**: o QR já foi usado (aparecem a hora e quem validou). **Tela cinza**: o código não existe.
- Vários celulares podem validar ao mesmo tempo. O banco garante que o mesmo QR nunca é liberado duas vezes, mesmo que seja lido em dois aparelhos no mesmo instante.
- Se a câmera falhar, digite o código impresso abaixo do QR.
- Entregou errado? Use **Desfazer** no painel e o QR volta a valer.

## Segurança e LGPD

- As tabelas ficam fechadas: o site só usa funções específicas. O público consegue inscrever-se e recuperar o próprio QR (com e-mail e os 4 últimos dígitos do telefone), e mais nada.
- Lista, validação e exportação exigem o PIN da equipe. Para trocar o PIN, altere no fim do `supabase.sql` e rode de novo; quem estiver logado será desconectado.
- Depois do evento, exporte o CSV e, se for o caso, apague os dados no Supabase (`truncate public.inscricoes;`).

## Ajustes comuns

- **Mudar as vagas com inscrições em andamento:** use o campo **Vagas** de cada GT no **Painel** do credenciamento. A mudança vale na hora. Atenção: rodar o `supabase.sql` de novo volta as vagas para os números do arquivo.
- **Mais ou menos oficinas:** acrescente ou remova linhas nesse mesmo bloco. O formulário se ajusta sozinho.
- **Novos campos no formulário:** é preciso mexer em `index.html`, `api.js` e na função `inscrever` do SQL.

## Lista de presença (manhã e tarde)

1. No Supabase, rode `supabase-presenca.sql` no SQL Editor (depois do `supabase.sql`). Ele cria os períodos iniciais (tarde de 8/12 e manhã e tarde de 9 e 10/12) e não mexe em inscrições nem vagas. **Não suba este arquivo para o GitHub.**
2. A manhã de 8/12 não tem QR: quem fez o credenciamento (retirou o material) em 8/12 conta como presente nela no relatório. Isso é configurado em `presencaCredenciamento`, no `config.js`.
3. No credenciamento, aba **Presença**: crie ou exclua períodos em **Novo período de presença**. Para cada período, **Abrir lista**, **Exibir QR** (telão) e, ao final, **Fechar lista**.
4. O participante lê o QR, informa o e-mail e os 4 últimos dígitos do telefone e confirma. Quem não tiver celular pode registrar pelo celular de alguém da equipe.
5. O relatório de participação fica na mesma aba, com exportação em CSV e impressão.

## Certificados de mesa e comissão organizadora

1. No Supabase, rode `supabase-certificados.sql` no SQL Editor (uma vez). **Não suba este arquivo para o GitHub.**
2. No credenciamento, aba **Certificados**: cadastre os participantes de mesa (nome, como participou e a atividade da programação) e a comissão organizadora (nome e carga horária).
3. Use **Gerar** em cada linha ou **Gerar todos** para um PDF único (na janela de impressão, escolha "Salvar como PDF").
4. As atividades da lista ficam em `certificado.atividades`, no `config.js`. Para uma atividade fora da lista, escolha "Outra atividade".

## Meu certificado e validação

1. No Supabase, rode `supabase-validacao.sql` no SQL Editor (uma vez, depois dos outros). **Não suba este arquivo para o GitHub.**
2. No credenciamento, aba **Presença**: confira a frequência mínima e a carga horária (ficam salvas no banco) e marque **Liberar a página Meu certificado**.
3. Divulgue o link `meu-certificado.html`: a pessoa digita o e-mail e baixa o PDF. Para mesa e comissão, cadastre o e-mail na aba **Certificados**.
4. Todo certificado sai com um código e um QR code no rodapé; qualquer pessoa confere em `validar.html`.
