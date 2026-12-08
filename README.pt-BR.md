# opencode-session-groups

Plugin de GUI para o OpenCode Desktop V2 que organiza as sessões em **grupos
virtuais por projeto** — sem mover a sessão de pasta, sem alterar a sidebar
nativa e sem interferir nos seus comandos.

Os grupos são virtuais: ficam no metadado da sessão e num store local do app, de
modo que a sessão nunca sai do projeto e o mesmo nome de grupo pode existir em
dois projetos sem misturar nada.

## Funcionalidades

- Diálogo **Organizar sessões** (`Ctrl+P` ou o comando de barra `/grupos`) com as
  sessões agrupadas por projeto e, dentro dele, por grupo.
- **Aba fixa "Grupos"** no painel lateral, com a mesma lista, busca, ordenação e
  ações do diálogo, além de atualização automática leve. A aba só aparece com o
  painel lateral aberto.
- Dois botões na titlebar: **Grupos (janela)** abre o diálogo e **Grupos (aba)**
  abre a aba lateral na sessão atual (o segundo só aparece com sessão aberta).
- Projetos recolhíveis, com avatar (inicial e cor das abas), contagem e grupos
  recuados abaixo do cabeçalho.
- Criar, renomear, colorir e descrever grupos por projeto num único formulário;
  excluir um grupo move as sessões dele para "Sem grupo" sem apagá-las.
- **Grupo da sessão** no metadado `session-groups.group`, com o prefixo entre
  colchetes do título (`[Revisões] 1234 – rascunho`) como alternativa.
- **Tags da sessão** no metadado `session-groups.tags`, como uma string separada
  por vírgula; até 10 tags de 24 caracteres, com sugestões do mesmo projeto.
- Linha da sessão em duas linhas: título, datas de criação e alteração e menu `⋯`
  na primeira; chips de tags na segunda.
- Cabeçalho de colunas ordenável, busca livre com filtro `#tag` e datas curtas no
  idioma do app.
- Store local do plugin para cor, descrição, recolhimento e tags ocultas, por
  projeto.
- Opções de plugin `defaultGroups`, `legacyGroupKey` e `legacyTagsKey`.
- Interface em inglês e português do Brasil, com inglês como fallback.

## Instalação

### Recomendado: pelo npm

Adicione `"opencode-session-groups"` ao array `plugins` do seu `opencode.jsonc`
global:

```jsonc
{
  "plugins": ["opencode-session-groups"]
}
```

> **Precisa ser o config global.** Os botões e a aba lateral fazem parte da
> interface, e o OpenCode Desktop só carrega a interface de um plugin a partir do
> `~/.config/opencode/opencode.jsonc` global. Declarar o plugin no `opencode.json`
> de um projeto carrega só a parte servidor, e nenhum ícone aparece. Depois de
> editar o arquivo, feche e abra o OpenCode Desktop (uma vez, às vezes duas).

Como alternativa, o CLI pode registrar o pacote por você (a sintaxe exata pode
variar entre versões do OpenCode — nas versões mais novas não existe o
subcomando `add`):

```sh
opencode plugin -g opencode-session-groups
```

### Pasta local (desenvolvimento / teste)

Clone o repositório, instale as dependências e faça o build:

```sh
git clone https://github.com/NivaldoSilveira/opencode-session-groups.git
cd opencode-session-groups
bun install
bun run build
```

Depois aponte uma pasta dentro de `~/.config/opencode/plugins/` para o clone. No
Windows, um junction:

```powershell
New-Item -ItemType Junction -Path "$HOME\.config\opencode\plugins\opencode-session-groups" -Target "<caminho do clone>"
```

No Linux e no macOS, um link simbólico:

```sh
ln -s "<caminho do clone>" ~/.config/opencode/plugins/opencode-session-groups
```

A pasta `dist/` é versionada de propósito: o bundle da GUI acompanha o
repositório, então o clone já funciona antes do `bun run build` — o build apenas
regenera o bundle.

> A instalação por spec git (`github:...` ou `git+https://...`) não funcionou no
> OpenCode Desktop 1.19.6 (Windows); use npm ou a pasta local.

## Configuração

As opções vão no entry do plugin em `opencode.jsonc`, no formato objeto com
`package` e `options`:

```jsonc
{
  "plugins": [
    {
      "package": "opencode-session-groups",
      "options": {
        "defaultGroups": ["Revisões", "Especificações", "Documentação"],
        "legacyGroupKey": "old.group",
        "legacyTagsKey": "old.tags"
      }
    }
  ]
}
```

- `defaultGroups` (`string[]`, padrão `[]`): grupos semeados uma única vez num
  store novo.
- `legacyGroupKey` / `legacyTagsKey` (`string`, opcionais): chaves de metadado de
  um cliente antigo, lidas somente enquanto a chave nova não existe. Toda
  gravação vai para a chave nova, e a chave antiga nunca é apagada.
- Mover para "Sem grupo" grava string vazia na chave nova, para a chave antiga não
  "puxar" a sessão de volta.

## Como os dados são guardados

- **Grupo** e **tags** ficam no metadado da sessão, no servidor
  (`session-groups.group` e `session-groups.tags`), e sobrevivem a reinícios.
- **Cor, descrição, recolhimento, tags ocultas e grupos vazios** ficam no store
  local do plugin, por projeto — não vão para o servidor e não aparecem em outra
  máquina.
- O escopo do grupo vem do projeto da sessão (`projectID`; sem ele, o caminho da
  pasta normalizado). Sessão sem os dois cai em **"Sem projeto"**.

## Atalhos e comandos

| Comando | Atalho | O que faz |
| --- | --- | --- |
| Organizar sessões | `mod+shift+g` | Abre o diálogo de organização. |
| Organizar sessões (barra) | `/grupos` (pt), `/groups` (en) | Mesmo diálogo, pelo composer. |
| Abrir aba Grupos | — | Abre o painel lateral na aba de grupos. |
| Mover sessão atual para grupo… | — | Lista só os grupos do projeto da sessão aberta. |
| Editar tags da sessão atual… | — | Abre o diálogo de tags com sugestões do projeto. |

## Capturas de tela

As capturas mostram a interface em inglês; em português do Brasil os textos aparecem traduzidos.

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/dialog.png" width="720" alt="Diálogo Organizar sessões: projetos, grupos, cores e tags">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/side-panel.png" width="360" alt="Aba fixada no painel lateral com a mesma lista">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/new-group.png" alt="Formulário de novo grupo: nome, cor e descrição">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/edit-tags.png" alt="Editor de tags com sugestões do mesmo projeto">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/titlebar-window.png" width="520" alt="Botões da barra de título">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/titlebar-tab.png" width="520" alt="Botões da barra de título">

## Limitações

- A API de GUI é **experimental** e pode mudar entre versões do OpenCode; o
  plugin mira `@opencode/plugin` 2.x.
- A aba **Grupos** só aparece com o painel lateral aberto; recarregar o app não
  abre o painel sozinho.
- **Cor e descrição de grupo são locais** ao app; as **tags** vão para o servidor.
- Não há arrastar nem grupos na sidebar nativa.
- Lista até 200 sessões não arquivadas.

## Desenvolvimento

```sh
bun install
bun test          # testes de lógica
bun run build     # gera dist/gui-experimental.cjs e dist/index.js
bun run watch     # rebuild contínuo do bundle da GUI
```

## Licença

[MIT](./LICENSE)
