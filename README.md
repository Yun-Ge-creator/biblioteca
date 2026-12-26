# Biblioteca

**Biblioteca** é um aplicativo Web **Local-First** criado como organizador e diário de bordo para projetos de desenvolvimento com IA (*vibecoding*). Ele reúne em um único lugar, rodando 100% na sua máquina, o histórico de decisões e bugs, a galeria de capturas de tela (com suporte a `Ctrl+V`) e o cofre de prompts de cada projeto.

---

## Por que Local-First?

Seus projetos experimentais, prints de tela, caminhos locais e prompts estratégicos pertencem a você. A Biblioteca armazena tudo localmente na pasta `data/` (ignorada pelo `.gitignore`), usando SQLite e arquivos de imagem em disco, sem nuvem obrigatória e sem risco de vazar dados pessoais ao versionar o código.

---

## Funcionalidades (MVP v0.1)

- **Dashboard de Projetos**: visão geral em cards com status (`Ativo`, `Pausado`, `Concluído`), tags, resumo e contadores de entradas, prints e prompts.
- **Linha do Tempo**: diário cronológico por projeto com categorias visuais (`Atualização`, `Bug`, `Decisão`, `Nota`).
- **Galeria de Prints**: upload por clique, arrastar e soltar (*drag & drop*) ou colagem direta da área de transferência com `Ctrl+V`, além de visualização em tela cheia (*lightbox*).
- **Cofre de Prompts**: biblioteca organizada com título, objetivo, texto em fonte monoespaçada, edição rápida e botão de **Copiar com 1 clique**.
- **Acessibilidade**: interface construída com HTML semântico, suporte a teclado (`Escape` para fechar modais/lightbox) e validada com `eslint-plugin-jsx-a11y`.

---

## Arquitetura

```text
biblioteca/
├── backend/                # API REST (Node.js + Express + node:sqlite + Multer)
│   └── src/
│       ├── db.js           # Conexão SQLite, PRAGMA foreign_keys e schema automático
│       ├── server.js       # Configuração do Express, CORS, estáticos e rotas
│       └── routes/         # Rotas modulares: projects, entries, screenshots, prompts
├── frontend/               # Interface Web (React + Vite + Tailwind CSS + Lucide)
│   └── src/
│       ├── api/            # Cliente HTTP para a API local
│       ├── components/     # Modais, badges, abas, cards e lightbox
│       ├── pages/          # Dashboard e página de detalhes do projeto
│       └── index.css       # Tokens visuais mapeados a partir do DESIGN.md
├── data/                   # Gerado localmente (ignorado no Git)
│   ├── biblioteca.db       # Banco SQLite local
│   └── uploads/            # Imagens enviadas pelo usuário
├── DESIGN.md               # Referência oficial do sistema visual (Vercel Inspired)
└── package.json            # Scripts unificados de desenvolvimento e lint
```

---

## Identidade Visual (`DESIGN.md`)

A interface segue o arquivo [`DESIGN.md`](./DESIGN.md) preservado na raiz do repositório:

- **Paleta**: fundo suave `#fafafa`, cards em `#ffffff`, tinta principal `#171717`, bordas sutis `#ebebeb` e acentos semânticos controlados (`#0070f3`, `#f5a623`, `#ee0000`, `#7928ca`, `#50e3c2`), com o gradiente atmosférico *Develop / Preview / Ship* reservado à faixa de abertura.
- **Tipografia**: `Geist` (pesos 400, 500 e 600, com *tracking* negativo nos títulos) e `Geist Mono` para metadados técnicos, caminhos e blocos de prompt, carregadas gratuitamente via Google Fonts.
- **Elevação**: sombras empilhadas sutis combinadas com anel interno de `1px` (*inset hairline*).

---

## Pré-requisitos

- **Node.js 22.5+** (recomendado Node.js 24+ ou 26+, que já inclui o módulo nativo `node:sqlite` sem precisar de compiladores C++ no Windows).
- **npm** (incluído com o Node.js).

---

## Como rodar localmente

1. Instale todas as dependências (raiz, backend e frontend):

```bash
npm run install:all
```

2. Inicie o backend (porta `3001`) e o frontend (porta `5173`) juntos:

```bash
npm run dev
```

3. Abra no navegador:

```text
http://localhost:5173
```

### Outros comandos úteis

- Verificar acessibilidade e qualidade de código no frontend:

```bash
npm run lint
```

- Gerar build de produção do frontend:

```bash
npm run build
```

---

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](./LICENSE) para mais detalhes.

Autor: **YunGe** (`@Yun-Ge-creator`)
