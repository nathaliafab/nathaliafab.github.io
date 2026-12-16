# nathaliafab.github.io

Meu site pessoal, em português e inglês. Feito com [Astro](https://astro.build) e TypeScript, publicado no GitHub Pages.

## Como funciona

Todo o conteúdo mora em **um só lugar**: `src/data/`. As páginas só leem esses arquivos, então atualizar o site é editar dados, não HTML.

| Arquivo | O que controla |
| --- | --- |
| `profile.ts` | Nome, cargo, "Sobre" e links de contato |
| `stack.ts` | Tecnologias com ícone; `rows` define o que aparece em destaque (o resto vai no letreiro) |
| `projects.ts` | Projetos: capa, descrição, tags e links |
| `papers.ts` | Artigos publicados e reconhecimentos |
| `events.ts` | Eventos e hackathons |
| `linkedin.json` | Cargos e experiência importados do LinkedIn (alimenta o currículo). Não existe até a primeira importação, e sem ele o currículo sai sem a seção de experiência |
| `experience.ts` | Lê o `linkedin.json` e agrupa os cargos por empresa (sem texto próprio) |

Cada texto tem uma versão `pt` e outra `en`. Para criar ou ajustar algo, copie um item existente e edite.

- **Novo projeto:** coloque a capa (1200×627) em `src/assets/projects/`, importe em `projects.ts` e copie um item. As imagens são otimizadas no build.
- **Fotos do carrossel:** coloque os arquivos em `src/assets/projects/<id>/` (ordem alfabética, por isso o prefixo `01-`, `02-`...). A legenda vem de `captions` em `projects.ts`, pelo nome do arquivo sem número e extensão (ex.: `01-pagina-inicial.png` → `pagina-inicial`); sem tradução cadastrada, usa o próprio nome do arquivo.
- **Foto e imagem de compartilhamento:** a foto do "Sobre" é `public/avatar.jpg` (quadrada, sem metadados) e a prévia de links (LinkedIn, WhatsApp) é `public/og.png` (1200×630).
- **Nova tecnologia:** procure o ícone em [icon-sets.iconify.design](https://icon-sets.iconify.design) (prefira o conjunto `devicon`, que é colorido), instale o pacote `@iconify-json/...` se for um conjunto novo e adicione em `stack.ts`.

### Currículo em PDF

O currículo (português e inglês) é gerado a partir dos mesmos dados do site, com o mesmo visual. As páginas de impressão ficam em `src/components/Cv.astro` (`/cv` e `/pt/cv`, fora do sitemap) e os botões de download ficam ativos quando os arquivos `public/cv-pt.pdf` e `public/cv-en.pdf` existem (sem eles, cada metade do botão aparece cinza e desabilitada).

**Gerar os PDFs** (precisa de Chrome ou Edge instalado; se não for achado, defina `CHROME_PATH`):

```bash
npm run cv
```

Isso faz o build, abre `/pt/cv` e `/cv` num navegador sem interface e salva os PDFs em `public/`. Os PDFs são arquivos gerados e commitados: mexeu em perfil, stack, projetos, formação, artigos ou no LinkedIn, rode `npm run cv` de novo e commite os dois.

**De onde vêm os dados**

| Parte do currículo | Fonte |
| --- | --- |
| Cabeçalho, resumo, idiomas, links | `profile.ts` (`role`, `description`, `spoken`, `links`) |
| Competências | `rows` em `stack.ts` (as mesmas linhas da seção Stack) |
| Formação, artigos, prêmios | `education.ts`, `papers.ts` |
| Projetos | os de `projects.ts` marcados com `cv: true` |
| Experiência e pesquisa | `linkedin.json` (importado do LinkedIn) |

Ou seja, não há texto duplicado: mexeu no site, o currículo acompanha.

**Atualizando a experiência pelo LinkedIn.** O LinkedIn não permite ler o perfil por script (login obrigatório e termos de uso proíbem crawler), então o caminho é o export oficial dos dados:

1. LinkedIn → Configurações → Privacidade de dados → **Obter uma cópia dos seus dados** → escolha a **primeira opção** (arquivo de dados maior) → *Solicitar arquivo*. Não adianta marcar só "Perfil": ele gera apenas o `Profile.csv`, sem os cargos. O arquivo maior pode demorar horas, e o LinkedIn limita a frequência dos pedidos.
2. Baixe o `.zip` do e-mail e extraia (o arquivo que importa é `Positions.csv`).
3. Rode `npm run linkedin -- caminho/para/Positions.csv` (atualiza `src/data/linkedin.json` e lista os cargos lidos) e depois `npm run cv`.
4. Commite `src/data/linkedin.json`, `public/cv-pt.pdf` e `public/cv-en.pdf`.

A experiência do currículo vem **só** do LinkedIn, sem nada escrito à mão: o texto sai exatamente como está no seu perfil, e nos dois PDFs (o do português também). O nome da empresa é cortado no primeiro " - " (ex.: "CNPq - Conselho Nacional…" vira "CNPq"). Para o PDF em português ter a experiência em português, o perfil do LinkedIn precisa estar em português.

### Blog

Crie um arquivo `.md` em `src/content/blog/`:

```md
---
title: 'Título do post'
description: 'Resumo de uma linha.'
pubDate: 2026-12-01
tags: ['ia']
---

Texto do post.
```

Enquanto não houver post publicado, o link "Blog" não aparece no menu. Posts com `draft: true` só aparecem no `npm run dev`. O feed RSS fica em `/rss.xml`.

## Rodando localmente

Precisa de Node 22+.

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # checagem de tipos
npm run build    # gera a pasta dist/
npm run preview  # abre o build
```

## Publicação

Cada push na branch `main` roda `.github/workflows/deploy.yml`, que compila e publica no GitHub Pages.
Na primeira vez: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
