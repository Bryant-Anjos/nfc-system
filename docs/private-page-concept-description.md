Create a high-fidelity UI/UX mockup of the private management page for a pet identification service called “PetTag”.

This is an early MVP. Do NOT include authentication screens, subscription plans, billing, account settings, user profiles, multiple tags, statistics, notifications, admin panels, or other SaaS features. The application assumes the user is already inside the private area and is managing exactly ONE pet page associated with ONE physical NFC/QR tag.

OVERALL DESIGN:

- Modern, clean SaaS dashboard aesthetic.
- White background with very light gray sections.
- Professional but friendly pet-oriented visual identity.
- Coral/red as the primary accent color.
- Blue as a secondary accent.
- Green for active/success states.
- Rounded cards with subtle borders and shadows.
- Clean sans-serif typography similar to Inter or SF Pro.
- Generous spacing.
- Desktop-first responsive layout.
- Do not make the interface look like a complex enterprise dashboard.

HEADER:
Create a simple top header.

- PetTag paw logo in coral followed by “PetTag”.
- On the right, show only a simple “Voltar para página pública” link/button with an external-link icon.
- No user avatar, notifications, billing, help center, or account menus.

MAIN CONTENT:
Center the content in a maximum-width container.

At the top show the pet's basic identity:

- Small circular or rounded-square photo of a golden retriever named “Bob”.
- Large heading: “Bob”
- Green status badge: “Ativo”
- Below, show:
  - “Cachorro”
  - “Labrador Retriever”
  - “4 anos”

- Show the associated tag:
  “Tag: PT-8F4K2”
- Add a small copy icon beside the tag identifier.
- Add a prominent link:
  “Ver página pública”

PAGE CONFIGURATION:
Create the main configuration area as a large card.

Heading:
“Configuração da página pública”

Supporting text:
“Escolha o que acontece quando alguém escanear a tag do Bob.”

MODE SELECTION:
Create two large selectable options.

OPTION 1 — PET PROFILE:

- Selected by default.
- Radio button showing it is active.
- Title: “Página do pet”
- Description:
  “Exibe as informações do Bob e permite que quem encontrá-lo entre em contato com você.”
- Use a simple pet/card icon.

OPTION 2 — REDIRECT:

- Unselected.
- Radio button.
- Title: “Redirecionar para uma URL”
- Description:
  “Ao acessar a tag, a pessoa será enviada diretamente para outro site.”
- Use a chain/link icon.

When “Redirecionar para uma URL” is selected, show a URL input below it:
Label:
“URL de destino”

Example:
“https://instagram.com/...”

Add basic URL validation.

PUBLIC URL:
Below the mode selector, show a separate section:

Heading:
“Endereço da página”

Show:

“https://pettag.com/p/bob”

Include a copy button.

Explain briefly:
“Este é o endereço gravado na tag NFC e usado pelo QR Code.”

Make clear that the physical tag always points to this PetTag URL, while the destination can be changed from this private page.

INFORMATION TO DISPLAY:
If “Página do pet” is selected, show another card:

Heading:
“Informações exibidas”

Supporting text:
“Escolha quais informações aparecerão na página pública.”

Use simple toggle switches for:

- Foto do pet — ON
- Nome — ON
- Espécie — ON
- Raça — ON
- Idade — ON
- Sexo — ON
- Descrição — ON
- Características — ON
- Peso — OFF
- Microchip — OFF
- Informações médicas — OFF

Do not add complicated customization.

PET INFORMATION:
Below the visibility controls, show a compact editable section:

Heading:
“Informações do pet”

Fields:

- Nome
- Espécie
- Raça
- Sexo
- Data de nascimento
- Foto
- Descrição
- Características

Use a clean form layout with labels above inputs.

CONTACT:
Create a small card titled:

“Contato com o dono”

Description:
“Permita que quem encontrar o Bob envie uma mensagem sem precisar conhecer seus dados de contato.”

Show:

- Toggle: “Permitir contato” — ON
- Toggle: “Permitir compartilhamento da localização” — ON

Do not implement multiple contact methods or complicated privacy settings yet.

PUBLIC PAGE PREVIEW:
On the right side of the configuration area, show a narrow mobile-phone-style preview of the public page.

The preview should contain:

- Bob's photo
- Bob's name
- Species/breed/age
- A visible lost-pet alert
- “ENTRAR EM CONTATO” button
- A few identifying characteristics

The preview should visually resemble the previously designed PetTag public page.

SAVE:
At the bottom of the main configuration area, place one prominent coral button:

“Salvar alterações”

Beside it show a subtle success indicator when changes are saved:

“Alterações salvas”

IMPORTANT UI CONSTRAINTS:

- Only ONE pet.
- Only ONE physical tag.
- No authentication UI.
- No account management.
- No pricing.
- No subscriptions.
- No billing.
- No statistics.
- No multiple-pet management.
- No multiple-tag management.
- No admin functionality.
- No notification center.
- No complex settings.
- No sidebar with dozens of sections.
- Do not introduce features that are not necessary for configuring the relationship between the physical tag, the private page, and the public page.

The final interface should feel like a focused product configuration screen rather than a complete SaaS administration system.

The most important interaction should be immediately obvious:

Physical NFC/QR tag
→ PetTag public URL
→ either the pet profile OR the configured external URL.

Use realistic Portuguese UI text throughout.
