---
name: tailwind-utilities
description:
  Enforce Tailwind CSS v4 conventions in the react-utils monorepo. Use when editing
  CSS, adding or reviewing custom classes, or converting handwritten styles. Converts
  custom CSS into `@utility` definitions, uses `@apply` with `@theme` tokens, keeps
  element styles in `@layer base`, and forbids raw style declarations for reusable
  classes.
---

# Tailwind Utilities Only

Every custom style in this repo must be expressed as a Tailwind utility. Handwritten
CSS declarations are a last resort.

## When to use

- Editing any `*.css` file, especially `apps/tan-react/src/styles.css`.
- Adding a custom class or component style.
- Converting an existing stylesheet to Tailwind.
- Reviewing a diff that introduces raw CSS.
- Setting up Tailwind in a new app under `apps/`.

## Core rules

1. **CSS-first Tailwind v4.** Start the stylesheet with:

   ```css
   @import 'tailwindcss';
   ```

   Define design tokens in `@theme`. Do not create `tailwind.config.js` for theme
   values, and never use the v3 directives `@tailwind base`, `@tailwind components`
   or `@tailwind utilities`.

2. **Reusable classes become `@utility`.** Never define a custom class with raw
   declarations. Use `@apply` with Tailwind utilities:

   ```css
   /* Wrong */
   .nav {
     display: flex;
     gap: 0.75rem;
   }

   /* Correct */
   @utility nav {
     @apply flex gap-3;
   }
   ```

3. **Element styles live in `@layer base`.** Style `body`, `h1`, `section`, `code`,
   `input`, `button`, etc. inside a single `@layer base` block, using `@apply`.

4. **Use theme tokens through utilities.** Tokens declared in `@theme` generate
   utilities:

   ```css
   @theme {
     --color-guardian-surface: #111827;
     --color-guardian-border: #1e293b;
   }

   @utility card {
     @apply border-guardian-border bg-guardian-surface rounded-xl border p-5;
   }
   ```

   Prefer generated utilities over `var(--color-...)` inside `@apply`.

5. **Use CSS nesting for descendants.** Inside `@utility`, target descendants, states
   and modifiers with `&`:

   ```css
   @utility nav {
     @apply flex gap-3;

     & a {
       @apply text-slate-300 no-underline hover:text-sky-300;
     }

     & a.active {
       @apply text-sky-300;
     }
   }

   @utility session-dot {
     @apply size-2 rounded-full bg-slate-500;

     &.connected {
       @apply bg-green-500;
     }
   }
   ```

6. **One-off styling belongs in JSX.** If a class is used once, put the utilities
   directly on the element instead of adding an `@utility`:

   ```tsx
   <main className='mx-auto max-w-2xl px-6 py-12'>{children}</main>
   ```

7. **Avoid Tailwind name collisions.** Do not define a custom utility with a name
   Tailwind already owns (`container`, `flex`, `grid`, `nav` is fine, etc.). Inline
   the utilities or prefix the name.

8. **Prefer the scale; use arbitrary values only when necessary.** Use `gap-3`,
   `p-5`, `text-slate-300` before reaching for `gap-[0.75rem]`, `p-[1.25rem]` or
   `text-[#cbd5e1]`. Arbitrary values are acceptable when preserving an existing
   design (e.g. `text-[0.9rem]`, `opacity-[0.45]`).

9. **No raw declarations in `@utility`.** Inside `@utility`, use `@apply` for every
   property that has a Tailwind equivalent. Keep raw declarations only for things
   Tailwind cannot express (for example `[font:inherit]` or `color-scheme` when no
   utility exists).

## Conversion recipe

1. Move token values into `@theme` (`--color-*`, `--font-*`, etc.).
2. Move element selectors into `@layer base` and replace their declarations with
   `@apply`.
3. For each custom class:
   - Used once → inline its utilities in the JSX and delete the rule.
   - Used more than once → rewrite it as `@utility <name> { @apply ...; }`.
4. Convert descendant and state selectors with nesting:

   ```css
   .details dt {
     color: #94a3b8;
   }
   .details dd {
     margin: 0;
   }
   ```

   becomes:

   ```css
   @utility details {
     @apply grid gap-x-4 gap-y-[0.35rem];

     & dt {
       @apply text-slate-400;
     }

     & dd {
       @apply m-0;
     }
   }
   ```

5. Remove any `tailwind.config.*` or PostCSS setup used only for theme values.
6. Run the validations below.

## Canonical example

`apps/tan-react/src/styles.css` is the reference implementation:

- `@theme` for tokens.
- `@layer base` for element styles.
- `@utility` for every reusable class (`nav`, `session-dot`, `link-button`, `form`,
  `details`, etc.).
- Nested `&` selectors for descendants and states.

## Validation

Run from the repository root:

```bash
vp check --fix apps/<app>/src
vp -C apps/<app> run build
```

Then confirm the generated CSS contains the utilities:

```bash
CSS=$(ls -t apps/<app>/.output/public/assets/*.css | head -1)
grep -F -o '.nav{' "$CSS"
grep -F -o '.nav a{' "$CSS"
grep -F -o '.session-dot.connected{' "$CSS"
```

If a utility is missing, check that its class name is actually used in a source file
— Tailwind only emits used utilities.

## Review checklist

- [ ] Stylesheet starts with `@import 'tailwindcss';`.
- [ ] Design values live in `@theme`.
- [ ] Element styles are inside `@layer base` and use `@apply`.
- [ ] Every reusable class is an `@utility` with `@apply`.
- [ ] Descendants/states use nested `&` selectors.
- [ ] No raw CSS declarations remain for reusable classes.
- [ ] No `tailwind.config.*` used for theme values.
- [ ] `vp check` and the app build pass.
