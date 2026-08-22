# PetTag 🐾

Sistema de identificação para pets via tags físicas **NFC + QR Code**.
Implementação MVP do conceito descrito em [`docs/project.md`](docs/project.md).

> **Modelo fundamental:** uma tag física = um registro = uma página pública + um link privado de configuração. **Não há login para o cliente.**

## Como funciona

```text
NFC / QR Code
     ↓
https://<dominio>/p/<token-público-aleatório>
     ↓
Página do pet   OU   307 → URL externa (modo redirecionar)
```

O dono configura tudo em `/manage/<token-privado>` — link exclusivo entregue na compra da tag. Quem encontra o pet vê apenas o que o dono preencheu e usa os botões de contato (WhatsApp / ligação / e-mail / endereço).

## Stack

| Camada    | Escolha                                            |
|-----------|----------------------------------------------------|
| App       | Next.js 15 (App Router) + TypeScript               |
| Estilo    | Tailwind CSS v4                                    |
| Banco     | **SQLite embutido** via `node:sqlite` (zero deps)  |
| Validação | Zod                                                |
| Testes    | Vitest                                             |

> O esquema SQL segue o docs (`tags` única, §9). Para migrar a PostgreSQL/Supabase depois, basta trocar a camada `src/lib/db.ts`.

## Rodando

```bash
pnpm install
cp .env.example .env      # ajuste ADMIN_PASSWORD e NEXT_PUBLIC_BASE_URL

pnpm seed                 # cria a tag demo "Bob" e imprime as URLs
pnpm dev                  # http://localhost:3000
```

Scripts:

```bash
pnpm dev        # desenvolvimento
pnpm build      # build de produção
pnpm start      # serve o build
pnpm test       # vitest
pnpm typecheck  # tsc --noEmit
pnpm seed       # cria tag demo com dados do Bob (docs)
```

## Rotas

| Rota                        | Descrição                                              |
|-----------------------------|--------------------------------------------------------|
| `/`                         | Landing estática                                       |
| `/p/<token-público>`        | Página pública do pet ou redirect temporário           |
| `/manage/<token-privado>`   | Editor privado (sem login — posse do link = credencial)|
| `/admin`                    | Área interna do operador (protegida por senha)         |
| `/api/manage/[token]`       | GET/PATCH da configuração                              |
| `/api/admin/session`        | POST login / DELETE logout                             |
| `/api/admin/tags`           | GET inventário / POST criar tag                        |
| `/api/admin/tags/[id]`      | PATCH: `regenerate-private`, `activate`, `deactivate`  |

## Fluxo do operador (criar e vender tag)

1. Entre em `/admin`, faça login com `ADMIN_PASSWORD`.
2. **+ Criar nova tag** → gera tokens público/privado e mostra os links.
3. Grave a **URL pública** no NFC (e gere o QR com ela). Bloqueie o NFC.
4. Entregue a tag física + o **link privado** ao comprador.
5. Se o dono perder o link: **Gerar novo link privado** invalida o antigo (§11).

## Modelo de segurança

- **Token público**: ~20 chars base62, armazenado em claro (não é segredo — está impresso no NFC/QR).
- **Token privado**: 48 chars base62, armazenado **apenas como hash SHA-256** (§10/§15). O link completo é exibido **uma única vez** na criação/regeneração.
- Token inválido ou tag inativa retornam o **mesmo 404** — sem enumerar existência.
- `noindex, nofollow, noarchive`: header `X-Robots-Tag` (todas as rotas dinâmicas), `<meta robots>` e `robots.txt` bloqueando `/p/`, `/manage/`, `/admin/`, `/api/`.
- Sem diretórios de pets, sitemap, busca ou APIs de enumeração.
- Anti-loop: redirecionamento para o próprio domínio é rejeitado.
- Sessão admin: cookie httpOnly assinado por HMAC-SHA256 derivado da senha, expira em 12h.

## Desvios conscientes dos docs

- **307 em vez de 302** no modo redirecionar: o `redirect()` de páginas do Next emite 307 (temporário, preserva método) — semanticamente equivalente à intenção do §18 ("o dono pode mudar o destino depois"). `NextResponse.rewrite()` em route handlers não é suportado no Next 15, então a página pública é renderizada direto pela rota `/p/[token]`.
- **Foto do pet** fica como data URL comprimida (≤800px JPEG) no SQLite — substituir por Supabase Storage quando migrar de banco.

## Estrutura

```text
src/
├── app/
│   ├── page.tsx                  # landing
│   ├── p/[token]/page.tsx        # pública: 404 | redirect | perfil
│   ├── manage/[token]/page.tsx   # editor privado
│   ├── admin/page.tsx            # login + inventário
│   └── api/                      # manage + admin (session, tags)
├── components/                   # PawLogo, CopyButton, ShareButton, editores
├── lib/                          # db (sqlite), tokens, schema (zod), auth, urls
└── scripts/seed.ts               # tag demo Bob
tests/                            # vitest (tokens, db, schema)
```
