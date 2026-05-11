# Design System Inspired by Busuu

## 1. Visual Theme & Atmosphere

Busuu's design system embodies a modern, energetic, and globally inclusive aesthetic that celebrates language learning and community connection. The visual identity combines bold, vibrant accents with a clean, approachable interface that feels both professional and inviting. The design prioritizes clarity and accessibility while maintaining playful, dynamic elements that reflect the excitement of learning. Rich blue backgrounds paired with bright neon green create strong visual contrast and energy, while careful use of whitespace and neutral tones ground the experience. The system is designed to feel contemporary, tech-forward, and optimistic—encouraging users to engage with language learning as an achievable, rewarding journey.

**Key Characteristics**
- Bold primary blue (`#1E2D40`) paired with vibrant accent green (`#11EE92`) for high-impact CTAs
- Clean, minimalist layout with generous whitespace for clarity
- High contrast and accessibility-first color combinations
- Rounded, friendly button shapes with smooth interactions
- Supportive typography hierarchy using bold, confident font weights
- Playful accent colors (`#00B2FF`, `#11EE92`) for highlights and engagement elements
- Community-forward visual language celebrating diversity and connection

## 2. Color Palette & Roles

### Primary
- **Deep Navy** (`#1E2D40`): Primary background, text color for headings and primary UI elements. Used extensively for headers, navigation, and dark surfaces.
- **Dark Slate** (`#252B2F`): Secondary dark color for alternating surfaces and subtle depth variation.

### Accent Colors
- **Vibrant Green** (`#11EE92`): Call-to-action buttons, success states, engagement highlights. High-contrast accent that draws attention.
- **Sky Blue** (`#00B2FF`): Secondary accent for highlights, decorative elements, and secondary interactions.
- **Ocean Blue** (`#116EEE`): Tertiary accent for links and supplementary interactive states.

### Interactive
- **Bright Green Button** (`#11EE92`): Primary action button background with dark navy text (`#1E2D40`).
- **Navy Button** (`#1E2D40`): Secondary action button background with white text (`#FFFFFF`).
- **Link Blue** (`#116EEE`): Default link color for underlined, interactive text elements.

### Neutral Scale
- **Pure White** (`#FFFFFF`): Primary surface color, card backgrounds, high-contrast text background.
- **Light Gray** (`#F3F5F8`): Subtle background sections, alternating surfaces, low-emphasis containers.
- **Medium Gray** (`#A2A2A2`): Disabled states, secondary text, reduced-emphasis labels.
- **Dark Gray** (`#4B5766`): Body text secondary color, supporting information.
- **Soft Border** (`#C1C8D1`): Subtle dividers and input borders.
- **Light Border** (`#DCDFE5`): Minimal divider lines for section separation.

### Surface & Borders
- **Card Surface** (`#FFFFFF`): Primary container with optional light shadow.
- **Subtle Section** (`#F3F5F8`): Low-contrast section backgrounds for visual hierarchy.
- **Border Neutral** (`#C1C8D1`): Standard border color for inputs and dividers.

### Status
- **Success Green** (`#11EE92`): Positive feedback, completion states.
- **Informational Blue** (`#116EEE`): Neutral information, links, educational highlights.

## 3. Typography Rules

### Font Family
**Primary Font:** NistaFonts (custom brand typeface)  
Fallback stack: `NistaFonts, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`

**Secondary Font:** System sans-serif  
Stack: `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif`

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|------|------|------|--------|-------------|----------------|-------|
| Display / Hero | NistaFonts | 48px | 900 | 62px | 0px | Largest, highest impact headlines |
| H1 / Main Heading | NistaFonts | 32px | 800 | 44.8px | 0px | Page-level primary headings |
| H2 / Section Heading | NistaFonts | 34px | 800 | 47.6px | 0px | Major section dividers |
| H3 / Subsection | NistaFonts | 24px | 700 | 33.6px | 0px | Smaller section headers |
| H4 / Small Heading | sans-serif | 14px | 700 | 21px | 0px | Category labels, list headers |
| H5 / Meta | sans-serif | 13px | 700 | 20px | 0px | Minimal labels, metadata |
| Body / Paragraph | NistaFonts | 16px | 700 | 24px | 0px | Primary body text (bold default) |
| Body Secondary | NistaFonts | 16px | 400 | 24px | 0px | Secondary body text (regular weight) |
| Label / Form | sans-serif | 16px | 600 | normal | 0px | Form labels and input placeholders |
| Input Text | sans-serif | 16px | 400 | normal | 0px | Form input content |
| Caption / Small | sans-serif | 12px | 400 | 18px | 0px | Fine print, captions, helper text |
| Button Text | NistaFonts | 16px | 700 | 24px | 0px | All button labels |
| Link Text | NistaFonts | 16px | 700 | 22px | 0px | Inline and standalone links |

### Principles
- **Confidence and Clarity:** NistaFonts is used as the primary brand font at high weights (700–900) to project confidence and authority in language education.
- **Visual Hierarchy:** Bold weight defaults (700) make typography self-organizing; secondary content explicitly uses 400 weight for visual subordination.
- **Accessibility:** Generous line heights (1.4–1.5) and consistent sizing ensure readability across devices.
- **Consistency:** Font weights cluster around 700, 800, 900 for headlines and 400, 600 for body/input, reducing decision fatigue.
- **Brand Reinforcement:** NistaFonts appears in all user-facing text to strengthen brand identity; system sans-serif reserved for form inputs and metadata.

## 4. Component Stylings

### Buttons

#### Primary Button (Green Accent)
- **Background:** `#11EE92`
- **Text Color:** `#1E2D40`
- **Font:** NistaFonts, 16px, weight 700
- **Padding:** `12px 24px`
- **Border Radius:** `100px`
- **Border:** `2px solid #11EE92`
- **Height:** `48px`
- **Line Height:** `24px`
- **Box Shadow:** none
- **Hover State:** Darken green to `#0DD97D`, text remains `#1E2D40`
- **Active State:** Further darken to `#09B860`
- **Disabled State:** Background `#C1C8D1`, text `#A2A2A2`, cursor not-allowed

#### Secondary Button (Dark Navy)
- **Background:** `#1E2D40`
- **Text Color:** `#FFFFFF`
- **Font:** NistaFonts, 16px, weight 700
- **Padding:** `12px 24px`
- **Border Radius:** `100px`
- **Border:** `2px solid #1E2D40`
- **Height:** `48px`
- **Line Height:** `24px`
- **Box Shadow:** none
- **Hover State:** Background lightens to `#2D3A4F`, border follows
- **Active State:** Background `#1E2D40`, add `1px` inset border
- **Disabled State:** Background `#A2A2A2`, text `#F3F5F8`

#### Ghost Button (Transparent)
- **Background:** transparent
- **Text Color:** `#FFFFFF`
- **Font:** NistaFonts, 16px, weight 700
- **Padding:** `0px`
- **Border Radius:** `26px`
- **Border:** none
- **Height:** `48px`
- **Line Height:** `24px`
- **Box Shadow:** none
- **Hover State:** Background `rgba(255, 255, 255, 0.1)`
- **Active State:** Background `rgba(255, 255, 255, 0.2)`

#### Rounded Secondary (26px Radius)
- **Background:** `#1E2D40`
- **Text Color:** `#FFFFFF`
- **Font:** NistaFonts, 16px, weight 700
- **Padding:** `12px 24px`
- **Border Radius:** `26px`
- **Border:** none
- **Height:** `48px`
- **Line Height:** `24px`
- **Box Shadow:** none
- **Hover State:** Add subtle shadow `rgba(0, 0, 0, 0.1) 0px 4px 6px 0px`

### Cards & Containers

#### Standard Card
- **Background:** `#FFFFFF`
- **Border:** `1px solid #DCDFE5`
- **Border Radius:** `24px`
- **Padding:** `32px 40px`
- **Box Shadow:** `rgba(0, 0, 0, 0.05) 0px 2px 4px 0px`
- **Margin Bottom:** `24px`

#### Subtle Section Card
- **Background:** `#F3F5F8`
- **Border:** none
- **Border Radius:** `24px`
- **Padding:** `40px 44px`
- **Box Shadow:** none
- **Margin Bottom:** `32px`

#### Language Selection Card
- **Background:** `#F3F5F8`
- **Border:** none
- **Border Radius:** `24px`
- **Padding:** `20px 24px`
- **Box Shadow:** none
- **Hover State:** Background lightens slightly to `#E8EBF0`
- **Display:** Flex, centered, with flag icon left-aligned

### Inputs & Forms

#### Text Input
- **Background:** `#FFFFFF`
- **Text Color:** `#000000`
- **Font:** sans-serif, 16px, weight 400
- **Padding:** `12px 15px`
- **Border Radius:** `50px`
- **Border:** `1px solid #C1C8D1`
- **Height:** `48px`
- **Line Height:** normal
- **Placeholder Color:** `#A2A2A2`
- **Focus State:** Border color `#116EEE`, box shadow `0px 0px 0px 2px rgba(17, 110, 238, 0.1)`
- **Disabled State:** Background `#F3F5F8`, text `#A2A2A2`, border `#DCDFE5`, cursor not-allowed

#### Search Input
- **Background:** `#FFFFFF`
- **Text Color:** `#000000`
- **Font:** sans-serif, 12px (or 16px), weight 400
- **Padding:** `6px 15px 6px 35px`
- **Border Radius:** `50px`
- **Border:** `1px solid #4B5766`
- **Height:** `31px`
- **Icon:** Positioned left, 15px from edge
- **Focus State:** Border `#116EEE`, subtle shadow

#### Form Label
- **Color:** `#1E2D40`
- **Font:** sans-serif, 16px, weight 600
- **Line Height:** normal
- **Margin Bottom:** `8px`
- **Display:** block

### Navigation

#### Header Navigation
- **Background:** transparent (or hero blue background)
- **Height:** `90px`
- **Display:** Flex, space-between, items centered
- **Padding:** `21px 0px`
- **Font:** NistaFonts, 16px, weight 400
- **Text Color:** `#252B2F`

#### Navigation Link
- **Color:** `#252B2F`
- **Font:** NistaFonts, 16px, weight 400
- **Text Decoration:** none
- **Padding:** `8px 16px`
- **Hover State:** Color `#116EEE`, underline appears
- **Active State:** Color `#116EEE`, bold weight 700

#### Mobile Menu
- **Background:** `#1E2D40`
- **Overlay:** `rgba(0, 0, 0, 0.5)` (semi-transparent)
- **Button Color:** `#FFFFFF`
- **Icon:** Three horizontal lines, color `#FFFFFF`

### Links

#### Standard Link
- **Color:** `#116EEE`
- **Font:** NistaFonts, 16px, weight 700
- **Text Decoration:** none
- **Hover State:** Text decoration underline, color darkens to `#0D4BA3`
- **Active State:** Color `#0A3570`
- **Visited State:** Color `#6B3FA0` (optional)

#### Secondary Link
- **Color:** `#116EEE`
- **Font:** NistaFonts, 16px, weight 400
- **Hover State:** Underline appears, weight becomes 700

### Badges & Tags

#### Language Badge
- **Background:** `#F3F5F8`
- **Text Color:** `#1E2D40`
- **Font:** sans-serif, 14px, weight 700
- **Padding:** `8px 16px`
- **Border Radius:** `20px`
- **Display:** Inline-flex, gap `8px`
- **Icon:** Flag emoji or SVG, 20px × 20px

#### Success Badge
- **Background:** `#11EE92`
- **Text Color:** `#1E2D40`
- **Font:** sans-serif, 12px, weight 700
- **Padding:** `4px 12px`
- **Border Radius:** `12px`

## 5. Layout Principles

### Spacing System
**Base Unit:** `4px`

**Spacing Scale:**
- XS: `4px` — Gaps between tightly grouped elements, icon spacing
- SM: `8px` — Tight padding, small component gaps
- MD: `12px` — Standard padding for form inputs and small containers
- LG: `20px` — Comfortable padding for cards and sections
- XL: `24px` — Section margin, card spacing
- 2XL: `32px` — Major section spacing
- 3XL: `40px` — Large container padding
- 4XL: `44px` — Extra-large padding for prominent cards
- 5XL: `48px` — Major spacing between distinct sections
- 6XL: `52px` — Large vertical rhythm
- 7XL: `60px` — Maximum section spacing

**Usage Context:**
- `4px–12px`: Form inputs, button padding, tight groupings
- `20px–24px`: Card padding, medium sections
- `32px–40px`: Container padding, feature sections
- `48px–60px`: Full-width section spacing, hero sections

### Grid & Container
- **Max Width:** `1316px` (inferred from navigation width)
- **Desktop Padding:** `40px 60px` (left/right margins)
- **Tablet Padding:** `24px 40px`
- **Mobile Padding:** `16px 20px`
- **Column Strategy:** 12-column flexible grid on desktop; 6 columns on tablet; full width on mobile
- **Gap:** `24px` between grid items on desktop, `16px` on tablet, `12px` on mobile
- **Section Pattern:** Full-width sections with centered max-width containers inside

### Whitespace Philosophy
Busuu prioritizes breathing room and visual clarity. Sections are generously spaced (`48px–60px` vertical gap) to create natural visual hierarchy and reduce cognitive load. Cards and containers use consistent padding (`32px–44px`) to ensure content isn't cramped. Negative space is used intentionally to guide user focus toward key CTAs (green buttons). Margins scale consistently, and no content should feel crowded; empty space is treated as a design element.

### Border Radius Scale
- `2px` — Minimal, pixel-perfect precision (rare, used for very fine details)
- `12px` — Small badges and labels
- `20px` — Medium components, badge radius
- `24px` — Standard container and card radius
- `26px` — Alternative rounded button radius
- `50%` — Fully rounded, circular elements (avatars, icons)
- `45%` — Slightly irregular roundness for organic feel (optional decorative elements)
- `100px` — Maximum roundness, pill-shaped buttons with long horizontal padding

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| Base (0) | No shadow, flat | Background surfaces, primary container |
| Subtle (1) | `rgba(0, 0, 0, 0.05) 0px 2px 4px 0px` | Standard cards, default containers |
| Soft (2) | `rgba(0, 0, 0, 0.1) 0px 4px 6px 0px` | Hovered buttons, elevated cards, modals |
| Medium (3) | `rgba(0, 0, 0, 0.15) 0px 8px 12px 0px` | Floating panels, important dialogs |
| Strong (4) | `rgba(0, 0, 0, 0.2) 0px 12px 24px 0px` | Dropdown menus, top-level modals |

**Depth Philosophy:**  
Busuu uses shadows sparingly and subtly. Depth is achieved primarily through color contrast and spacing rather than heavy shadows. Shadows appear on hover states and elevated interactive elements to signal interactivity. The shadow color is always black with reduced opacity (`0.05–0.2`) to maintain visual lightness. This approach keeps the interface modern and clean while preserving depth cues and component definition.

## 7. Do's and Don'ts

### Do
- **Use the vibrant green (`#11EE92`)** for primary call-to-action buttons to drive engagement and conversions.
- **Maintain consistent 48px minimum height** for all interactive elements (buttons, inputs, navigation items) to ensure touch accessibility.
- **Apply NistaFonts at weight 700 or higher** for all headings and primary UI text to reinforce brand identity.
- **Use generous whitespace** (24px–60px margins) between major sections to guide user focus and reduce cognitive overload.
- **Pair dark navy (`#1E2D40`)** with white text for maximum contrast and readability on dark backgrounds.
- **Employ rounded borders (24px–100px)** on buttons and cards to create a friendly, approachable feel.
- **Layer cards with subtle shadows** (`0px 2px 4px rgba(0, 0, 0, 0.05)`) for gentle depth definition.
- **Stack form inputs with 12px padding** and 50px border radius for a modern, minimalist input style.
- **Highlight key metrics and social proof** using large, bold typography (32px–48px, weight 800–900).
- **Support multiple languages** with responsive, scalable typography that adapts to character width variations.

### Don't
- **Avoid using heavy shadows** (`0px 20px 40px` or higher) that make the interface feel dated or cluttered.
- **Don't pair light text on light backgrounds** — ensure minimum WCAG AA contrast (4.5:1 for body text, 3:1 for large text).
- **Never use conflicting fonts** — stick to NistaFonts for brand text and system sans-serif for forms only.
- **Avoid buttons smaller than 48px tall** or narrower than 40px wide to prevent missed touches on mobile.
- **Don't apply bright green (`#11EE92`)** to background surfaces; reserve it exclusively for high-impact CTAs.
- **Avoid inconsistent padding** within cards; use the defined scale (`12px`, `20px`, `24px`, `32px`, `40px`).
- **Don't disable standard hover and focus states** on interactive elements — these are essential for accessibility.
- **Avoid long lines of body text** (>60 characters on mobile, >80 on desktop) that strain readability.
- **Don't mix multiple accent colors** in a single hero section; prioritize one dominant color per area.
- **Avoid text smaller than 12px** for body content, except captions and fine print.

## 8. Responsive Behavior

### Breakpoints

| Name | Width | Max Container | Side Padding | Font Scale | Column Count |
|------|-------|---------------|--------------|-----------|--------------|
| Mobile (XS) | 320px–479px | 100% | 16px | 90% of base | 1–2 |
| Small Mobile (SM) | 480px–639px | 100% | 20px | 95% of base | 2 |
| Tablet (MD) | 640px–1023px | 100% | 40px | 100% of base | 6 |
| Desktop (LG) | 1024px–1365px | 1200px | 60px | 100% of base | 12 |
| Large Desktop (XL) | 1366px+ | 1316px | 60px | 100% of base | 12 |

### Touch Targets
- **Minimum touch target size:** `48px × 48px` for all interactive elements (buttons, inputs, links, navigation items)
- **Button padding:** `12px 24px` ensures comfortable tap zones on mobile
- **Spacing between targets:** Minimum `8px` vertical/horizontal gap to prevent accidental taps
- **Input height:** `48px` for text inputs across all breakpoints
- **Navigation link area:** `48px` minimum height, `16px` horizontal padding per link
- **Icon clickable area:** `48px × 48px` minimum, centered on icon

### Collapsing Strategy
- **Hero section:** On mobile, reduce heading size from 48px to 32px; adjust line height proportionally
- **Multi-column sections:** On tablet, shift from 3-column to 2-column grid; on mobile, full-width single column
- **Navigation:** Desktop shows inline links; tablet shows icon-only hamburger menu; mobile uses full-screen slide-out drawer
- **Padding:** Desktop `40px–60px` → tablet `24px–40px` → mobile `16px–20px`
- **Language cards grid:** Desktop 5 cards per row → tablet 3 cards → mobile 2 cards per row
- **Statistics cards:** Desktop 3 columns → tablet 2 columns → mobile 1 column (stacked)
- **Button width:** Desktop `auto` width with `24px` padding; mobile expands to full container width with `20px` margin
- **Typography:** H2 (48px) on desktop reduces to 32px on tablet and 28px on mobile
- **Spacing between sections:** Desktop `60px` → tablet `48px` → mobile `32px`

## 9. Agent Prompt Guide

### Quick Color Reference
- **Primary CTA Button:** Vibrant Green (`#11EE92`) with dark navy text (`#1E2D40`)
- **Secondary Button:** Deep Navy (`#1E2D40`) with white text (`#FFFFFF`)
- **Background (Default):** Pure White (`#FFFFFF`)
- **Background (Subtle Sections):** Light Gray (`#F3F5F8`)
- **Heading Text:** Deep Navy (`#1E2D40`)
- **Body Text:** Dark Slate (`#252B2F`) or Dark Gray (`#4B5766`)
- **Link Color:** Ocean Blue (`#116EEE`)
- **Accent Highlights:** Sky Blue (`#00B2FF`) or Vibrant Green (`#11EE92`)
- **Disabled State:** Medium Gray (`#A2A2A2`)
- **Border Color:** Soft Border (`#C1C8D1`) or Light Border (`#DCDFE5`)
- **Success/Positive:** Vibrant Green (`#11EE92`)

### Iteration Guide

1. **Start with navy-on-white or white-on-navy** — these are the dominant color pairs. Use navy (`#1E2D40`) for dark surfaces and headings, white (`#FFFFFF`) for light backgrounds.

2. **Apply vibrant green (`#11EE92`) exclusively to primary CTAs** — buttons labeled "Learn for free," "Sign in," or main conversion actions. Pair with navy text for maximum contrast.

3. **Use NistaFonts at weight 700 or higher for all user-facing text** to maintain brand consistency. Reserve weight 400 for secondary body text and form inputs only.

4. **Enforce 48px minimum height on all interactive elements** (buttons, inputs, navigation items) to ensure touch accessibility. Padding should be `12px` vertical, `24px` horizontal.

5. **Add subtle shadows only on hover states and elevated components** — use `rgba(0, 0, 0, 0.1) 0px 4px 6px 0px` as the default elevated shadow. Never use shadows heavier than `0px 12px 24px 0px`.

6. **Apply 24px border radius to cards and containers**, `100px` to pill-shaped buttons, and `50%` to circular elements (avatars, icons).

7. **Space major sections with 48px–60px vertical margin** on desktop. Reduce to 32px on mobile. Use 24px for card/component spacing.

8. **Use light gray (`#F3F5F8`) for subtle background sections** — this creates visual hierarchy without harsh contrast. Pair with navy or dark gray text.

9. **Link color is ocean blue (`#116EEE`)**. Underline on hover, bold weight 700. Never use this color for buttons; reserve for text links only.

10. **On mobile, collapse multi-column grids to single or two-column layouts**. Reduce padding to `20px` and ensure buttons expand to container width (minus margins). Trigger hamburger menu at 640px breakpoint.