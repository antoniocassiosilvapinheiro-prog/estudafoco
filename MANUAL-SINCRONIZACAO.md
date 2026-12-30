# Manual de Sincronização Automática — EstudaFoco (GitHub Gist Privado)

Este guia mostra, passo a passo, como sincronizar automaticamente seus estudos (timer, revisões espaçadas, flashcards, anotações e preferências) entre **PC, iPhone e Android** usando um **GitHub Gist privado**, de graça e sem precisar enviar arquivos `.json` manualmente.

---

## O que você vai precisar

- Uma conta gratuita no **GitHub** (se ainda não tiver, crie em https://github.com/signup).
- A pasta atualizada `estudafoco-pwa` publicada em um link **HTTPS** (ex.: Netlify Drop, GitHub Pages ou Cloudflare Pages).

---

## Passo 1: Criar o Token no GitHub

1. Entre na sua conta do GitHub e abra este link direto já pré-configurado:
   - **https://github.com/settings/tokens/new?scopes=gist&description=EstudaFoco**
2. Confira os campos na tela:
   - **Note**: já virá preenchido como `EstudaFoco`.
   - **Expiration**: escolha **No expiration** (não expira) ou **1 year** (1 ano) para não precisar trocar toda hora.
   - **Select scopes**: a caixinha **`gist`** já virá marcada (é a única permissão necessária — o app **não** pede acesso aos seus repositórios nem a outros dados).
3. Role até o fim da página e clique em **Generate token**.
4. **Copie imediatamente o código gerado** (começa com `ghp_...`). O GitHub mostra esse código apenas uma vez.

> **Dica:** salve esse token temporariamente em um lugar seguro (como seu gerenciador de senhas) para colar no celular no Passo 4.

*(Se preferir usar um Fine-grained personal access token, selecione apenas a permissão **Account permissions → Gists: Read and write**.)*

---

## Passo 2: Atualizar o PWA hospedado

1. Suba novamente a pasta `estudafoco-pwa` atualizada no mesmo serviço onde você publicou o site (ex.: arraste a pasta no **Netlify Drop** ou envie os arquivos atualizados para o **GitHub Pages**).
2. Abra o **EstudaFoco** com internet pelo menos uma vez em cada aparelho para que o Service Worker atualize automaticamente para a versão `estudafoco-app-v2`.
   - Você vai notar que o botão verde no rodapé da barra lateral agora se chama **Backup e Nuvem**.

---

## Passo 3: Conectar no 1º aparelho (ex.: PC com seus dados)

1. Abra o **EstudaFoco** no aparelho onde estão seus estudos mais atuais.
2. Clique em **Backup e Nuvem** (no rodapé da barra lateral) ou no indicador de status no topo direito.
3. No cartão **Sincronização na Nuvem (GitHub Gist)**:
   - Cole o token (`ghp_...`) no campo **Token Pessoal do GitHub**.
   - Deixe o campo **ID do Gist (opcional)** **em branco**.
   - Mantenha marcada a opção **Sincronizar automaticamente ao salvar e ao abrir o app**.
4. Clique em **Conectar e Sincronizar**.

O app vai criar automaticamente um **Gist privado (secreto)** chamado `estudafoco-backup.json` na sua conta do GitHub, enviar seus dados e preencher o **ID do Gist** sozinho.

---

## Passo 4: Conectar no 2º aparelho (iPhone ou Android)

1. Abra o **EstudaFoco** no celular (com internet).
2. Toque em **Backup e Nuvem**.
3. Cole o **mesmo token** (`ghp_...`).
4. Deixe o campo **ID do Gist** **em branco** (o app localiza automaticamente o `estudafoco-backup.json` na sua conta) — ou, se preferir, copie o ID do PC usando o botão **Copiar** e cole no celular.
5. Toque em **Conectar e Sincronizar**.

Pronto! O celular vai baixar automaticamente tudo que estava salvo no PC.

---

## Como usar no dia a dia

- **Salvamento automático:** toda vez que você altera algo (finaliza um timer, cria um flashcard, edita uma anotação, conclui uma revisão), o app salva na hora localmente e envia para a nuvem **2 segundos depois**.
- **Ao abrir ou voltar para o app:** se a sincronização automática estiver ligada, o app verifica a nuvem e baixa novidades automaticamente (no máximo a cada 30 segundos ao alternar abas/apps).
- **Uso offline:** se estiver sem internet, nada se perde — o status mostra **`Salvo local (offline)`** e envia tudo automaticamente assim que a conexão voltar.
- **Botões manuais (quando precisar):**
  - **Sincronizar Agora:** compara a data de modificação local e na nuvem e mantém a versão mais recente.
  - **Enviar p/ Nuvem:** força o envio dos dados **deste aparelho** para o Gist (sobrescreve a nuvem).
  - **Baixar da Nuvem:** força o download dos dados **do Gist** para este aparelho (sobrescreve o local).
  - **Desconectar:** remove o token apenas deste aparelho (seus dados locais e o Gist continuam intactos).

---

## Segurança e privacidade

- O Gist criado é **secreto/privado** (`public: false`): só quem tem o link ou seu token acessa.
- **O seu token nunca entra nos arquivos de backup** (`estudafoco-backup.json` ou exportações manuais): ele fica guardado apenas no `localStorage` separado daquele aparelho (`estudafoco_gist_sync_v1`).
- Caso desconfie que seu token vazou, basta revogá-lo em **GitHub → Settings → Developer settings → Personal access tokens** e gerar um novo.

---

## Solução de problemas

| Problema | Como resolver |
| :--- | :--- |
| **Token inválido ou sem permissão** | Confira se copiou o token inteiro sem espaços e se o escopo **`gist`** está marcado. Se expirou, gere um novo e cole novamente. |
| **Gist não encontrado** | O Gist pode ter sido apagado no GitHub. O app limpa o ID automaticamente — clique em **Sincronizar Agora** para criar um novo backup privado. |
| **Editei no PC e no celular sem internet** | A sincronização automática usa a **versão salva mais recentemente**. Se quiser escolher manualmente qual manter, abra **Backup e Nuvem** e use **Enviar p/ Nuvem** ou **Baixar da Nuvem**. |
| **O botão ainda mostra "Backup por Arquivo"** | Feche e reabra o PWA com internet (ou atualize a página) para carregar a versão nova do Service Worker (`v2`). |
