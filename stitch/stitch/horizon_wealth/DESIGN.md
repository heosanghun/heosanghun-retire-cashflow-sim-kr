```markdown
# Design System Document: The Sovereign Path

## 1. Overview & Creative North Star
**Creative North Star: The Stoic Architect**

This design system rejects the cluttered, anxiety-inducing aesthetics of traditional high-frequency trading apps. Instead, it adopts the persona of a "Stoic Architect"—a digital environment that feels structured, expansive, and immovable. We move beyond "clean" into the realm of **Editorial Financialism**. 

The system breaks the "bootstrap template" look through **intentional asymmetry** and **tonal depth**. Rather than a rigid grid of boxes, we utilize expansive white space (using the `20` and `24` spacing tokens) to allow complex financial data to breathe. Layouts should feel like a premium broadsheet newspaper translated into a digital interface: authoritative typography, layered surfaces, and a complete absence of harsh structural lines.

---

## 2. Colors & Surface Philosophy
The palette is rooted in stability (`primary`: #000666) and the quiet vitality of growth (`secondary`: #1B6D24). 

### The "No-Line" Rule
To achieve a high-end editorial feel, **1px solid borders are strictly prohibited for sectioning.** Boundaries must be defined solely through background color shifts. 
- Use `surface-container-low` (#F3F3F3) for the main page body.
- Use `surface-container-lowest` (#FFFFFF) for primary content cards.
- Use `surface-container-high` (#E8E8E8) for sidebars or utility panels.
This creates "soft" boundaries that feel integrated, not caged.

### The Glass & Gradient Rule
Standard "flat" colors can feel sterile. To inject "soul" into the simulator:
- **Primary CTAs:** Use a subtle linear gradient from `primary` (#000666) to `primary_container` (#1A237E) at a 135-degree angle.
- **Floating Modals:** Employ **Glassmorphism**. Use `surface` (#F9F9F9) at 80% opacity with a `backdrop-blur` of 12px. This ensures the retirement projections remain visible behind the interaction, maintaining a sense of continuity.

---

## 3. Typography: Editorial Authority
We pair the geometric precision of **Manrope** for displays with the hyper-readability of **Inter** for data.

- **Display & Headlines (Manrope):** Use `display-lg` and `headline-lg` for life-stage milestones (e.g., "Your Retirement Horizon"). These should be set with slight negative letter-spacing (-0.02em) to feel "tight" and professional.
- **Body & Labels (Inter):** All simulator inputs and data points use `body-md` or `label-md`. 
- **The Power of Scale:** Create drama by placing a `display-lg` total balance next to a `label-sm` percentage change. This high-contrast scale draws the eye immediately to the most vital "truth" on the page.

---

## 4. Elevation & Depth: Tonal Layering
In this design system, shadows are a whisper, not a shout. We convey hierarchy through the **Layering Principle**.

- **Stacking Surfaces:** Instead of a drop shadow, place a `surface-container-lowest` card on top of a `surface-container-low` background. The subtle shift from #FFFFFF to #F3F3F3 provides enough contrast to signify "lift."
- **Ambient Shadows:** For high-priority floating elements (like a "Calculate" FAB), use an extra-diffused shadow: `offset-y: 8px, blur: 24px, color: rgba(26, 28, 28, 0.06)`. Note that we use a tinted version of `on_surface` rather than pure black.
- **The Ghost Border Fallback:** If a container sits on a background of the same color, use a "Ghost Border": `outline_variant` (#C6C5D4) at 15% opacity. It should be felt, not seen.

---

## 5. Components & Data Visualization

### Cards & Layout
- **Rule:** Forbid the use of divider lines. 
- **Execution:** Use vertical white space (token `8` or `10`) to separate content blocks. Group related data using a `surface-container-highest` (#E2E2E2) header bar that bleeds into a `surface-container-lowest` body.

### Inputs & Progress
- **Input Fields:** Use `rounded-md` (0.75rem). The inactive state should be `surface-container-high` with no border. On focus, transition to a `primary` "Ghost Border" (20% opacity) and a subtle inner glow.
- **Progress Bars (Growth):** Use `secondary` (#1B6D24) for the fill and `secondary_container` (#A0F399) for the track. This tonal pairing represents "potential" vs "realized" wealth.
- **Buttons:**
    - **Primary:** Gradient fill (Primary to Primary Container), `rounded-full`, white text.
    - **Secondary:** `surface-container-highest` fill with `on_surface` text. No border.

### Contextual Components
- **The "Cash Flow Stream":** A custom component using a smooth SVG spline curve (Emerald Green) to show income vs. expenses, avoiding the jagged "stock market" look to maintain a "Calm" mood.
- **Tonal Chips:** Use `secondary_fixed` (#A3F69C) with `on_secondary_fixed` (#002204) for positive financial status indicators.

---

## 6. Do’s and Don’ts

### Do:
- **Do** use `display-lg` for the "Final Number." It is the hero of the experience.
- **Do** use `surface_container_low` for the page background to reduce eye strain compared to pure white.
- **Do** lean on the `xl` (1.5rem) roundedness for large layout containers to soften the "institutional" feel of finance.

### Don’t:
- **Don’t** use pure black (#000000) for text. Always use `on_surface` (#1A1C1C) to maintain a premium, ink-on-paper feel.
- **Don’t** use "Alert Red" for minor negative fluctuations. Use `tertiary` (#380B00) for a sophisticated, muted warning that doesn't trigger panic.
- **Don’t** crowd the interface. If a screen feels full, increase the spacing from token `6` to `12`. Space equals trust.