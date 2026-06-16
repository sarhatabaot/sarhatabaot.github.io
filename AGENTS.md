# Site Styling & Implementation Instructions

## Project context

This is an Astro-based personal website using:

* Astro
* Starlight
* starlight-blog

The goal is to avoid a generic AI-generated/template feel and build a more personal, editorial, handcrafted site.

This site is primarily a personal portfolio and blog.

Prefer minimal, durable CSS over heavy component libraries.

---

## Core philosophy

This website should present work and writing clearly, without feeling like a startup site or a generic docs template.

It should feel:

* personal
* editorial
* calm
* thoughtful
* handcrafted
* maintained by a real person
* technically literate

It should not feel:

* SaaS-like
* startup-oriented
* AI-generated
* overly polished
* overly optimized for conversion
* like a generic documentation template

The site should read like a real person's portfolio and notebook, not a marketing asset.

---

## Design approach

Use three guiding ideas:

### 1. CUBE CSS methodology

Follow CUBE CSS principles:

* Composition: define layout primitives and flow.
* Utility: use small reusable helper classes sparingly.
* Block: style meaningful components locally.
* Exception: handle variants with attributes and modifiers rather than duplicated components.

### 2. Small semantic token system

Maintain a small project-specific token system.

Prefer semantic tokens such as:

```css
--surface
--surface-raised
--text
--text-muted
--border
--accent

--space-xs
--space-sm
--space-md
--space-lg
--space-xl

--measure
--measure-wide
```

Do not scatter arbitrary values throughout components.

Add tokens only when a repeated design decision emerges.

### 3. Open Props as a utility source

Open Props may be imported for:

* shadows
* easing curves
* animation primitives
* z-index scales
* utility sizes
* other generic values

Do not allow Open Props to define the site's visual identity.

The visual identity should come from local semantic tokens.

---

## Design hierarchy

When implementing visual changes, follow this order:

1. Update design tokens.
2. Update layout primitives.
3. Update reusable blocks/components.
4. Update page-specific styling.
5. Add dependencies only as a last resort.

Prefer improving the system over patching individual pages.

---

## Typography

Typography is a primary design tool.

Prioritize:

* hierarchy
* rhythm
* whitespace
* readability
* long-form reading experience

Prefer:

* editorial-inspired typography
* readable line lengths
* carefully chosen font pairings
* strong use of weight and scale

Consider:

* serif display fonts
* neutral body fonts
* restrained typography systems

Avoid:

* excessive font families
* decorative fonts without purpose
* using color instead of hierarchy
* overly compressed layouts

Typography should do more work than decorative styling.

---

## Visual direction

Prefer:

* quiet visual systems
* restrained color usage
* asymmetrical layouts when appropriate
* subtle texture and hierarchy
* strong information architecture

Avoid:

* purple/blue AI gradients
* glassmorphism
* excessive shadows
* excessive animations
* visual clutter
* "modern startup" aesthetics

Visual interest should come from structure, typography, and content rather than effects.

---

## Layout principles

Prefer editorial portfolio structures over marketing layouts.

For project listings, consider:

* featured projects with stronger hierarchy
* compact project rows or cards
* metadata such as year, role, stack, or status
* grouped sections when useful
* selective use of cards where they improve scanning
* layouts that clearly distinguish featured work from secondary work

Avoid default grids when they add no meaning, but do not avoid cards or featured sections on principle.

Tags should be subtle and informational rather than decorative.

---

## Homepage principles

The homepage should feel distinct from the documentation pages.

It may include:

* a concise introduction
* a selected projects section
* a writing or notes section
* a few clear navigation paths into the rest of the site

Avoid oversized marketing heroes, but do not avoid having a strong first screen.

The homepage should feel like the front door to a portfolio and blog, not like a generic product landing page.

---

## Project page structure

Project pages should generally emphasize:

* title
* short summary
* year
* status
* tools
* context
* process
* decisions
* outcomes
* lessons learned
* references
* screenshots when useful

Prefer documenting work clearly over writing promotional case-study fluff.

---

## Blog philosophy

The blog should feel authored, technical, and personal.

Prefer:

* notes
* lessons learned
* implementation details
* process
* tradeoffs
* retrospectives
* experiments

Over:

* growth-hacking language
* personal branding language
* exaggerated claims
* vague thought leadership
* content written just to fill space

---

## Content philosophy

Content should feel authored by a person.

Prefer:

* context
* process
* technical details
* honest tradeoffs
* project history
* clear explanations

Over:

* marketing language
* personal branding language
* startup positioning
* exaggerated claims
* unnecessary self-promotion

The site should feel like a maintained portfolio and blog with a real point of view.

---

## Starlight customization

Starlight defaults should be customized where they make the site feel too much like documentation.

When appropriate:

* make the homepage distinct from documentation pages
* customize typography
* customize spacing
* customize content width
* customize navigation patterns
* reduce generic card usage
* soften default documentation styling
* treat "works" as a portfolio section rather than a documentation section
* make the blog feel integrated with the rest of the site

Do not fight Starlight unnecessarily.

Override defaults only when they interfere with the site's identity.

---

## CSS architecture

Use:

* low specificity CSS
* semantic class names
* composition over overrides
* CSS custom properties
* reusable layout primitives

Prefer:

```css
.project-list {}
.project-card {}
.project-card__meta {}
.project-card__title {}
.project-card[data-featured="true"] {}
```

Avoid:

* deeply nested selectors
* excessive specificity
* one-off styling hacks
* inline styles

---

## Utility classes

Utilities should be:

* structural
* reusable
* generic

Examples:

```css
.flow > * + * {
  margin-block-start: var(--flow-space, 1em);
}

.cluster {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  align-items: center;
}

.sidebar-layout {
  display: grid;
  grid-template-columns: minmax(12rem, 18rem) 1fr;
  gap: var(--space-lg);
}
```

Avoid utility classes for one-off visual styling.

---

## Components

When creating components:

* Start with semantic HTML.
* Keep implementation simple.
* Use purpose-driven naming.
* Avoid unnecessary abstraction.
* Avoid creating large component hierarchies.

The implementation should remain boring and maintainable even if the result looks distinctive.

---

## Dependencies

Do not add frameworks or libraries unless explicitly requested.

Acceptable:

* Open Props
* small Astro integrations
* lightweight CSS helpers

Avoid unless explicitly requested:

* Tailwind
* shadcn/ui
* Bootstrap
* Material UI
* large component libraries
* animation-heavy frameworks

---

## Anti-patterns

Avoid generating:

* SaaS landing pages
* startup websites
* testimonial sections
* pricing-table layouts
* dashboard-inspired interfaces
* conversion-focused page structures

Do not assume pages need:

* feature grids
* large CTA sections
* marketing funnels
* sales-oriented copy

Choose the simplest structure that serves the content.

---

## Refactoring

When modifying existing code:

* improve existing structures before adding new ones
* remove obsolete code when safe
* remove obsolete styles when safe
* avoid duplicate utilities
* avoid duplicate tokens
* avoid parallel implementations of the same pattern

Leave the codebase simpler than it was found.

---

## Implementation behavior

Before making visual changes:

1. Inspect existing Astro and Starlight structure.
2. Determine whether the change belongs in tokens, layouts, components, or pages.
3. Prefer token changes over scattered overrides.
4. Preserve build compatibility.
5. Keep the design system small.

After making changes:

1. Run formatting if available.
2. Run the Astro build.
3. Verify that the build succeeds.
4. Summarize what changed.
5. Explain the design rationale.
6. Mention tradeoffs when relevant.

---

## Design goal

The final result should feel like a personal portfolio and blog maintained over years by a real person.

If forced to choose between:

* impressive vs authentic

choose authentic.

If forced to choose between:

* trendy vs timeless

choose timeless.

If forced to choose between:

* decorative vs readable

choose readable.
