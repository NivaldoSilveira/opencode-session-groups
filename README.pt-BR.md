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

```sh
opencode plugin add opencode-session-groups
```

Via git:

```sh
opencode plugin add git+https://github.com/NivaldoSilveira/opencode-session-groups.git#v0.1.0
```

A pasta `dist/` é versionada de propósito: o bundle da GUI acompanha o
repositório, então a instalação via git funciona sem build na sua máquina.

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
