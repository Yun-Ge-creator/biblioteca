# Biblioteca

**Biblioteca** é um aplicativo Web **Local-First** criado como organizador e diário de bordo para projetos de desenvolvimento com IA (*vibecoding*). Ele reúne em um único lugar, rodando 100% na sua máquina, o histórico de decisões e bugs, a galeria de capturas de tela (com suporte a `Ctrl+V`) e o cofre de prompts de cada projeto.

---

## Por que Local-First?

Seus projetos experimentais, prints de tela, caminhos locais e prompts estratégicos pertencem a você. A Biblioteca armazena tudo localmente na pasta `data/` (ignorada pelo `.gitignore`), usando SQLite e arquivos de imagem em disco, sem nuvem obrigatória e sem risco de vazar dados pessoais ao versionar o código.

---

## Funcionalidades (v0.2)

- **Dashboard de Projetos**: barra discreta de KPIs (`Total de Projetos`, `Ativos`, `Notas`, `Prints`, `Prompts`) com `tabular-nums`, busca rápida, filtro por status (`Ativo`, `Pausado`, `Concluído`) e cards com data relativa da última atualização, tags limitadas com `+N` e atalho para copiar o caminho local.
- **Linha do Tempo**: diário cronológico por projeto com filtro por tipo (`Todos`, `Atualização`, `Bug`, `Decisão`, `Nota`) e busca textual simples.
- **Galeria de Prints**: contador de prints, upload por clique, arrastar e soltar (*drag & drop*) ou colagem direta com `Ctrl+V`, além de visualização em tela cheia (*lightbox*) com título, data e fechamento por `Escape`.
- **Cofre de Prompts**: busca por título, objetivo ou conteúdo, bloco monoespaçado limpo, edição rápida e botão de **Copiar com 1 clique** com feedback `"Copiado!"`.
- **Acessibilidade**: HTML semântico, navegação por teclado e validação obrigatória com `eslint-plugin-jsx-a11y`.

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
│       ├── utils/          # Formatação de datas relativas, tags e metadados visuais
│       └── index.css       # Tokens visuais mapeados a partir do DESIGN.md
├── data/                   # Gerado localmente (ignorado no Git)
│   ├── biblioteca.db       # Banco SQLite local
│   └── uploads/            # Imagens enviadas pelo usuário
├── DESIGN.md               # Referência oficial do sistema visual (Amie)
└── package.json            # Scripts unificados de desenvolvimento, lint e build
```

---

## Identidade Visual (`DESIGN.md` — Amie)

A partir da `v0.2`, a interface segue o design system **Amie** definido no [`DESIGN.md`](./DESIGN.md) da raiz:

- **Filosofia (*Product-as-palette*)**: chrome da aplicação em branco puro (`#ffffff`), tinta preta (`#000000`), cinzas neutros (`#262626`, `#5c5c5c`, `#a0a0a0`) e bordas estruturais hairline (`#cdcdcd`), reservando a cor saturada para um único CTA principal em Sky Primary (`#11a8ff`), o ponto/rabisco salmão (`#f6a6a6`) e blocos pastel de conteúdo (`#ccf4da`, `#cfeeff`, `#a050ff`, `#fe6600`, `#01ca45`).
- **Tipografia**: `Inter` (`400`, `500`, `600`, `700`) em toda a interface e `JetBrains Mono` para blocos de prompt e caminhos locais, carregadas gratuitamente via Google Fonts.
- **Formas e elevação**: superfície plana com elevação por bordas `1px` (`#cdcdcd`), raio padrão de `8px` em botões/inputs, `12px` em cards e pílula completa (`9999px`) no CTA principal e filtros.

---

## Pré-requisitos

- **Node.js 22.5+** (recomendado Node.js 24+ ou 26+, que já inclui o módulo nativo `node:sqlite` sem exigir compiladores C++ no Windows).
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

## Changelog

### v0.2
- Migração completa do sistema visual para o novo `DESIGN.md` (**Amie**: fundo `#ffffff`, bordas `#cdcdcd`, CTA único `#11a8ff`, detalhes em `#f6a6a6`, badges pastel e tipografia `Inter` + `JetBrains Mono`).
- Dashboard mais compacto com remoção do botão `+ Novo Projeto` duplicado, barra de KPIs discretos (`Total de Projetos`, `Ativos`, `Notas`, `Prints`, `Prompts`) em `tabular-nums`, data/hora relativa nos cards e atalho rápido para copiar o caminho local.
- Página do projeto evoluída com filtro por tipo e busca textual na Linha do Tempo, contador explícito de prints na Galeria e busca por título/objetivo/conteúdo no Cofre de Prompts.

### v0.1
- MVP Local-First completo com monorepo `backend/` (Express + `node:sqlite` + Multer) e `frontend/` (React + Vite + Tailwind + Lucide + `eslint-plugin-jsx-a11y`).
- CRUD de projetos, Linha do Tempo, Galeria de Prints (clique, drag & drop e `Ctrl+V` + lightbox) e Cofre de Prompts com cópia em 1 clique.

---

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](./LICENSE) para mais detalhes.

Autor: **YunGe** (`@Yun-Ge-creator`)
