# opencode-session-groups

> **Requer OpenCode Desktop 2.6.x ou mais novo.** A versão 0.2.x usa o novo
> formato de GUI `plugin.toml`. **Não funciona** no OpenCode 2.5 e anteriores.
> Na 2.5, fique na linha `0.1.x`: `opencode-session-groups@0.1.1`.

Plugin de GUI do OpenCode Desktop que organiza suas sessões em **grupos virtuais
por projeto**, sem mover pasta nenhuma e sem alterar a barra lateral nativa.

Os grupos são virtuais: o grupo e as tags ficam nos metadados da sessão no
servidor, então uma sessão nunca sai do seu projeto e o mesmo nome de grupo pode
existir em dois projetos sem misturar nada.

## Recursos

- **Janela Organizar sessões** (`Ctrl+Shift+G` ou o comando `/grupos`), listando
  as sessões por projeto e depois por grupo, com busca, ordenação (título,
  criada, alterada) e botão de atualizar.
- **Painel fixo "Grupos"** na lateral, com a mesma lista sempre à mão. Dois
  botões na barra de título abrem a janela ou o painel.
- Seções de projeto recolhíveis, com avatar (inicial e cor do projeto) e uma
  linha guia vertical; grupos e sessões ficam recuados abaixo.
- Formulário **Novo grupo / Editar grupo**: nome, cor e descrição. Os nomes são
  validados (obrigatório, sem duplicar no mesmo projeto, ignorando maiúsculas e
  acentos). Editar renomeia todas as sessões; excluir manda para "Sem grupo".
- **Mover para grupo** pelo menu `⋯` de cada sessão (criando o grupo na hora),
  além de **renomear** e **arquivar**.
- **Tags de sessão**: texto livre, até 10 tags de 24 caracteres, com sugestões das
  tags já usadas no mesmo projeto. As tags aparecem como pequenos chips coloridos.
- **Busca** por título, projeto, grupo e tags; `#tag` filtra pela tag exata.
- Comandos: organizar sessões, abrir o painel Grupos, mover a sessão atual para um
  grupo, editar as tags da sessão atual.
- Interface em português do Brasil e em inglês.

## Instalação

Adicione o plugin à lista `plugins` do `opencode.jsonc` **global**
(`~/.config/opencode/opencode.jsonc`; no Windows
`%USERPROFILE%\.config\opencode\opencode.jsonc`).

### Por pasta local (verificado no OpenCode 2.6.1)

```sh
git clone https://github.com/NivaldoSilveira/opencode-session-groups.git
```

```jsonc
{
  "plugins": ["C:/caminho/para/opencode-session-groups"]
}
```

### Pelo npm

```jsonc
{
  "plugins": ["opencode-session-groups"]
}
```

> A documentação do runtime 2.6 trata o carregamento da GUI de um pacote npm como
> pendente. Se os botões não aparecerem pelo npm, use a pasta local acima.

A GUI só carrega pela configuração **global**. Depois de editar o arquivo, feche
e abra o OpenCode Desktop (uma vez, às vezes duas). O plugin declara a capacidade
`server-write`, necessária para salvar grupos e tags nas sessões.

## Opções

```jsonc
{
  "plugins": [
    {
      "package": "C:/caminho/para/opencode-session-groups",
      "options": { "defaultGroups": ["Reviews", "Specs", "Docs"] }
    }
  ]
}
```

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `defaultGroups` | `string[]` | `[]` | Nomes de grupo adicionados uma vez a um armazenamento novo, para um time começar com seus próprios grupos. |
| `legacyGroupKey` | `string` | vazio | Chave de metadado lida como grupo só enquanto a chave do próprio plugin não existe. |
| `legacyTagsKey` | `string` | vazio | Chave de metadado lida como tags só enquanto a chave do próprio plugin não existe. |

## Onde ficam os dados

- **Grupo e tags da sessão**: metadados da sessão no servidor do app
  (`session-groups.group` e `session-groups.tags`, esta como uma string separada
  por vírgulas). Sobrevivem a reinícios e ficam visíveis a qualquer cliente
  daquele servidor.
- **Cor, descrição, estado recolhido e grupos vazios**: armazenamento local do
  plugin, por projeto. Ficam na sua instalação e não acompanham você a outra máquina.
- **Escopo por projeto**: o grupo pertence ao projeto da sessão, identificado pelo
  `projectID` que o servidor devolve.

## Atalhos e comandos

| Comando | Atalho | O que faz |
| --- | --- | --- |
| Organizar sessões | `mod+shift+g`, `/grupos` (`/groups` em inglês) | Abre a janela do organizador. |
| Abrir painel Grupos | n/a | Abre a lateral na aba Grupos. |
| Mover sessão atual para grupo… | n/a | Lista os grupos do projeto da sessão aberta. |
| Editar tags da sessão atual… | n/a | Abre a janela de tags com sugestões. |

## Limitações

- A API de plugins de GUI é experimental e pode mudar entre versões do OpenCode.
  Esta versão mira o OpenCode Desktop 2.6.x (contrato de plugin 1.21).
- Cor e descrição do grupo são locais à instalação.
- Os grupos não aparecem na barra lateral nativa (ela não tem API para plugins) e
  não há arrastar e soltar. No máximo 200 sessões não arquivadas são listadas.

## Desenvolvimento

```sh
npm install
npm run build:gui   # empacota src/psy/init.ts em gui/init.js (esbuild)
npm test            # teste de fumaça com host simulado
```

- `gui/plugin.toml`: manifesto. `gui/init.js`: código da GUI empacotado (versionado).
- `dist/index.js`: parte mínima de servidor que registra o plugin.

## Licença

[MIT](./LICENSE)
