# Product Concept

## 1. The fundamental model

Each physical NFC tag represents exactly **one PetTag record**.

That record has:

```text
Physical tag
     │
     ├── NFC → public URL
     │
     ├── QR → public URL
     │
     ├── public page
     │
     └── private management page
```

For example:

```text
NFC / QR
    ↓
https://pettag.com/p/7Kx9mQ2vR8nL4sT9aBc6
    ↓
Public page
```

And the owner gets a completely different URL:

```text
https://pettag.com/manage/
4f9a72c81e6b...very-long-random-token...
```

That second URL is what they use to configure the page.

There is **no login**.

---

# 2. Public page

The public page is **not intended to be discoverable**.

It exists primarily because someone has:

- scanned the NFC tag, or
- scanned the QR code printed on the tag.

The public URL should therefore contain a **long cryptographically random token**.

Example:

```text
https://pettag.com/p/7Kx9mQ2vR8nL4sT9aBc6
```

Not:

```text
/p/bob
/p/123
/p/8F4K2
```

The first one makes brute-force discovery practically infeasible.

### Search engines

The public pages should also explicitly use:

```text
noindex
nofollow
noarchive
```

and the server should send the equivalent `X-Robots-Tag`.

There should also be:

- no pet directory
- no sitemap containing pet pages
- no public API to enumerate pets
- no sequential public identifiers
- no search functionality for pets

If someone randomly visits:

```text
/p/anything-they-guessed
```

they get:

```text
404 Not Found
```

So the intended discovery mechanism is:

**physical tag → NFC/QR → exact URL → page.**

---

# 3. What the public page does

There are two modes.

## Mode 1 — Pet information

The owner enters whatever information they want to expose.

For example:

```text
Bob
Cachorro
Labrador
4 anos

[photo]

Características:
- Mancha branca no peito
- Coleira preta
- Muito dócil

Contato:

Telefone:
(17) 99999-9999

WhatsApp:
(17) 99999-9999

Email:
owner@example.com

Endereço:
São José do Rio Preto - SP
```

But **nothing should be mandatory except whatever is necessary to make the page useful**.

If the owner doesn't want to expose their phone:

```text
Telefone: [empty]
```

Then the phone simply doesn't appear publicly.

If they don't want to expose an address:

```text
Endereço: [empty]
```

It doesn't appear.

There is no hidden contact system.

There is no Resend.

There is no contact form.

There is no message sent through your infrastructure.

The finder simply sees the information the owner chose to publish and uses whatever contact method is available.

---

# 4. Mode 2 — Redirect

This is the other important functionality you identified.

The owner can choose:

```text
Como essa tag deve funcionar?

○ Mostrar informações do pet

● Redirecionar para uma URL
```

Then:

```text
URL de destino:

https://instagram.com/bob
```

When someone scans:

```text
NFC
 ↓
pettag.com/p/7Kx9mQ2vR8nL4sT9aBc6
 ↓
302 Redirect
 ↓
https://instagram.com/bob
```

The physical NFC doesn't need to change.

The owner can change the destination later from the private page.

This is one of the main reasons to have your URL between the NFC and the final destination.

---

# 5. Private page

The private page is essentially an **editor for one tag**.

There is no dashboard.

There is no account.

There is no navigation to other pets.

There is no subscription.

There is no profile.

There is no settings section.

The page could look like:

```text
PetTag

Configurar sua tag

┌───────────────────────────────────┐
│                                   │
│          [foto do Bob]            │
│                                   │
│              Bob                  │
│                                   │
└───────────────────────────────────┘


Como a tag deve funcionar?

○ Página do pet
  Mostra os dados cadastrados abaixo.

○ Redirecionar para uma URL
  Leva diretamente para outro endereço.


────────────────────────────────────

Dados públicos

Nome
[ Bob ]

Espécie
[ Cachorro ]

Raça
[ Labrador ]

Sexo
[ Macho ]

Idade
[ 4 anos ]

Foto
[ Alterar foto ]

Descrição
[............................]

Características
[............................]


────────────────────────────────────

Dados de contato

Telefone
[............................]

WhatsApp
[............................]

Email
[............................]

Endereço
[............................]


────────────────────────────────────

URL pública

https://pettag.com/p/7Kx9mQ2vR8nL4sT9aBc6

[ Copiar URL ]


                         [ SALVAR ]
```

If redirect mode is selected, the pet fields can disappear and simply show:

```text
URL de destino

[ https://........................ ]

[ SALVAR ]
```

---

# 6. How you know which private pages exist

This is the important part you raised.

You, as the operator of PetTag, need to know:

```text
Tag A
Public URL: ...
Private URL: ...

Tag B
Public URL: ...
Private URL: ...

Tag C
Public URL: ...
Private URL: ...
```

This **doesn't require customer authentication**.

The database itself is your inventory.

For example:

```text
Tag
────────────────────────────────────────
A8F3K2
Public:  /p/7Kx9mQ...
Private: /manage/4f9a72...
Status:  ACTIVE

B72QD1
Public:  /p/9Lm3x...
Private: /manage/82bc91...
Status:  UNASSIGNED

X91PA3
Public:  /p/Q7z1...
Private: /manage/a73d...
Status:  ACTIVE
```

When you sell a physical tag, you retrieve its corresponding private URL and give it to the buyer.

---

# 7. You need a tiny internal admin tool

There is one thing I would change from the previous plan:

**The customer doesn't need authentication, but you still need an internal administration mechanism.**

Otherwise you would have to manually manipulate the database whenever you create a tag.

For the MVP, this can be extremely simple.

An internal page:

```text
PetTag — Tags

[ + Criar nova tag ]

────────────────────────────────

A8F3K2
Status: Ativa

Página pública
https://pettag.com/p/7Kx9mQ...

Página privada
https://pettag.com/manage/4f9a...

[ Copiar página privada ]
[ Abrir página privada ]
[ Desativar ]
```

You could protect this internal page with a simple admin authentication mechanism.

**This is not customer authentication.**

Customers never log in.

You, as the operator, need authentication because otherwise anyone who finds your admin URL could generate/access every customer's private page.

For the very first prototype, you could even avoid building the admin UI and create tags with a script/CLI. But once you start selling them, an internal tag-management page becomes worthwhile.

---

# 8. Tag creation flow

Your internal process becomes:

```text
Create tag
     ↓
Generate random public token
     ↓
Generate random private token
     ↓
Save both
     ↓
Generate public URL
     ↓
Generate private URL
     ↓
Generate QR
     ↓
Program NFC
     ↓
Lock NFC
     ↓
Give physical tag + private URL to customer
```

For example:

```text
PUBLIC TOKEN

7Kx9mQ2vR8nL4sT9aBc6

PRIVATE TOKEN

4f9a72c81e6b51d2a...
```

The NFC gets:

```text
https://pettag.com/p/7Kx9mQ2vR8nL4sT9aBc6
```

The private link is:

```text
https://pettag.com/manage/4f9a72c81e6b51d2a...
```

---

# 9. The database can be very small

I would actually simplify the schema considerably compared with the previous plan.

## `tags`

```text
id
public_token_hash
private_token_hash

mode
redirect_url

pet_name
species
breed
sex
birth_date
photo_url
description
characteristics

owner_name
owner_phone
owner_whatsapp
owner_email
owner_address

created_at
updated_at
```

That's enough for the MVP.

You don't even need a separate `pets` table because your fundamental business object is:

> **one physical tag = one public page = one private page**

Later, if you want multiple tags for the same pet, you can normalize it.

But don't build that complexity now.

---

# 10. Why store the tokens hashed?

The actual URLs need to work, but you don't necessarily need to store the raw secrets.

For the private token especially:

```text
Private URL
     ↓
hash
     ↓
database
```

When someone accesses:

```text
/manage/4f9a72...
```

you hash the provided token and look for the matching record.

The same principle can be applied to the public token.

This way, a database leak doesn't immediately reveal every private management URL.

---

# 11. What happens if the owner loses the private URL?

This is now a very simple operational problem.

You know which tag it belongs to.

From your internal admin page:

```text
A8F3K2

[ Gerar novo link privado ]
```

The old link becomes invalid.

The new link is:

```text
https://pettag.com/manage/new-random-token...
```

You give it to the owner.

No account recovery system is necessary.

---

# 12. NFC binding

The NFC itself should contain only:

```text
https://pettag.com/p/<public-token>
```

The QR code should contain exactly the same thing.

So:

```text
             ┌───────────┐
             │    NFC    │
             └─────┬─────┘
                   │
                   │
             ┌─────▼─────┐
             │   /p/...  │
             └─────┬─────┘
                   │
          ┌────────┴────────┐
          │                 │
          ▼                 ▼
    Pet information      Redirect
```

This is the permanent association between the physical object and your system.

---

# 13. The physical manufacturing workflow

This is now very clean.

You create:

```text
Tag A8F3K2
```

Generate:

```text
Public URL:
https://pettag.com/p/7Kx9mQv...

QR:
[generated]

NFC:
[programmed with same URL]
```

Then physically produce:

```text
3D printed tag
      ↓
NFC inserted
      ↓
NFC protected with epoxy
      ↓
NFC tested
      ↓
QR printed
      ↓
Tag packaged
```

The physical tag is now ready to sell.

---

# 14. Public page security

The public page is technically public, but **not publicly discoverable**.

That's an important distinction.

Use:

### Random URL

```text
/p/7Kx9mQ2vR8nL4sT9aBc6
```

### No indexing

```text
noindex
nofollow
noarchive
```

### No sitemap entry

Never put:

```text
/p/7Kx9m...
```

into your sitemap.

### No enumeration

Don't have:

```text
GET /api/pets
GET /api/tags
```

that exposes the records.

### No sequential IDs

Never:

```text
/p/1
/p/2
/p/3
```

### Invalid token

```text
/p/anything
        ↓
404
```

So in practice:

**The NFC/QR is the discovery mechanism.**

---

# 15. Private page security

Same principle, but stronger.

The private URL should use an even longer random token:

```text
/manage/
4f9a72c81e6b51d2a9c8...
```

Possession of that URL is equivalent to possession of the management credential.

The private endpoint must never be linked from the public page.

The private token should never appear in:

- page source of public pages
- QR codes
- NFC
- sitemap
- metadata
- public API responses

---

# 16. No email service

So remove Resend completely from the architecture.

The system doesn't need:

- email verification
- password reset
- contact notifications
- transactional email
- account recovery

The owner simply puts their contact information into the private page.

For example:

```text
WhatsApp:
(17) 99999-9999

Email:
bob@example.com

Telefone:
(17) 99999-9999
```

The public page renders only the fields that are filled.

If they leave everything blank:

```text
Contato

Nenhuma informação de contato foi
cadastrada pelo responsável.
```

You could optionally warn them privately:

> "Without contact information, someone who finds the pet won't know how to reach you."

But don't force them to provide anything.

---

# 17. The public contact section

If the owner enters:

```text
WhatsApp
Telefone
Email
Endereço
```

the public page can show:

```text
Como entrar em contato

[ WhatsApp ]

[ Ligar ]

[ Enviar email ]

Endereço:
Rua X, nº Y
São José do Rio Preto - SP
```

If only WhatsApp is provided:

```text
Como entrar em contato

[ Falar pelo WhatsApp ]
```

If only email:

```text
[ Enviar email ]
```

The UI dynamically adapts to whatever the owner chose to publish.

---

# 18. Public page in redirect mode

When redirect mode is enabled, the public page shouldn't show the pet profile at all.

It should simply redirect.

Potentially:

```text
GET /p/<token>

302 Location: <configured URL>
```

This also makes the system useful for people who want to use the NFC tag for something other than a pet profile.

---

# 19. Technologies

Now that the scope is this small, I would simplify the technology stack too.

### Frontend/backend

**Next.js + TypeScript**

One application.

### Database

**PostgreSQL**

### Database provider

**Supabase**

But use it only for:

- PostgreSQL
- Storage

No Supabase Auth.

### Storage

Supabase Storage for pet photos.

### Hosting

Cloudflare.

### DNS/HTTPS

Cloudflare.

### Testing

- Vitest
- Playwright

### Validation

Zod.

That's basically it.

No:

- Fastify
- Redis
- queues
- Resend
- authentication provider
- payment system
- background workers
- microservices

---

# 20. Routes

The entire application can be almost this small:

```text
/
    Optional landing page

/p/<public-token>
    Public pet page / redirect

/manage/<private-token>
    Private editor

/admin
    Internal tag management

/admin/tags
    Internal tag inventory

/api/manage/<private-token>
    Private page operations

/api/public/<public-token>
    Public page data
```

The admin routes are **for you**, not for the pet owner.

---

# 21. Environments

Still use:

```text
localhost
    ↓
staging.pettag.com
    ↓
pettag.com
```

Development and staging should use separate databases.

Production contains the actual tags.

---

# 22. MVP development order

I'd build it in this order.

### Phase 1 — Core data

- Tag creation
- Public token generation
- Private token generation
- PostgreSQL
- Pet/tag data

### Phase 2 — Private page

- Private URL
- Pet information editor
- Photo upload
- Contact information
- Public/redirect mode
- Redirect URL
- Save

### Phase 3 — Public page

- Random public URL
- Pet profile
- Contact information
- Responsive mobile design
- Redirect mode

### Phase 4 — Physical tag

- QR generation
- NFC programming
- NFC locking
- 3D printed prototype
- Waterproofing
- Real-device testing

### Phase 5 — Internal administration

- Create tags
- List tags
- See public/private URLs
- Copy private URL
- Regenerate private URL
- Activate/deactivate tag

At that point, you have the complete product.

---

# 23. The final architecture

```text
                         ┌─────────────────────┐
                         │    INTERNAL ADMIN   │
                         │                     │
                         │ Create/manage tags  │
                         └──────────┬──────────┘
                                    │
                           creates tag
                                    │
                    ┌───────────────┴──────────────┐
                    │                              │
              Public token                   Private token
                    │                              │
                    ▼                              ▼
           /p/<random-token>             /manage/<random-token>
                    │                              │
                    │                              │
              NFC + QR                     Owner receives link
                    │                              │
                    ▼                              ▼
             PUBLIC PAGE                    PRIVATE EDITOR
                    │                              │
              ┌─────┴─────┐                        │
              │           │                        │
              ▼           ▼                        ▼
          Pet profile   Redirect             Save configuration
              │           │                        │
              │           ▼                        │
              │      External URL                 │
              │                                    │
              └──────────────┬─────────────────────┘
                             │
                             ▼
                         PostgreSQL
                             │
                             ▼
                      Pet photo storage
```

The key idea is that **the physical tag doesn't belong to a user account**. It belongs to a record in your system.

You create the tag, generate its two secrets, program the public one into the NFC, and give the owner the private management URL. The owner then controls exactly one public page through that private URL.

That gives you the simplest possible product while preserving the important property you want: **a person who finds the tag can access the public page, but cannot discover or modify the private page merely by knowing the public URL.**
