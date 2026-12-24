## Using LeanWise in a Claude design

Everything above is about the npm package, for apps. For a design, canvas or page made in Claude, use the files of
this design system instead: the same components, already built.

**Copy these files**, each at the same path below `project/ds/<folder>/`:

- `project/tokens.json`
- `project/components/bundle.css`: every colour, the type, the fonts and the component styles, light and dark. There is no other
  stylesheet to load.
- `project/components/bundle.js`: the components, as `window.LeanWiseDesign_f2d907`. It uses the page's own React, 18 or 19.
- `project/fonts/`: `geist-latin-4.woff2`, `geist-latin-ext-3.woff2`, `geist-vietnamese-2.woff2`, `geist-cyrillic-1.woff2`,
  `geist-cyrillic-ext-0.woff2`, `geist-mono-latin-10.woff2`, `geist-mono-latin-ext-9.woff2`, `geist-mono-vietnamese-8.woff2`,
  `geist-mono-cyrillic-6.woff2`, `geist-mono-cyrillic-ext-5.woff2`, `geist-mono-symbols2-7.woff2`
- `project/assets/Providers/google.svg` and `project/assets/Providers/microsoft.svg`, for sign-in buttons
- `project/assets/Logos/logo-mark.svg`, `project/assets/Logos/logo-mark-ondark.svg`, `project/assets/Artwork/hero-mark.svg`,
  `project/assets/Artwork/hero-mark-ink.svg`, `project/assets/Artwork/hex-lattice.svg` and
  `project/assets/Artwork/hex-lattice-ink.svg`, which the stylesheet draws; `project/assets/Logos/logo-lockup.svg` for the name

**Load** in each artboard, after `support.js`: `components/bundle.css`, then `components/bundle.js`.

**Mount the real components**, never look-alikes. A component is `LeanWiseDesign_f2d907.<Name>`; no provider is needed,
except `TooltipProvider` around a `Tooltip`. Props are in `project/components/index.d.ts`, guidelines in
`project/components/<Name>/README.md`, a working example in `project/components/<Name>/preview.html`.

```html
<x-import component-from-global-scope="LeanWiseDesign_f2d907.LoginCard" title="Sign in">
  <x-import component-from-global-scope="LeanWiseDesign_f2d907.SignInForm" providers="{{providers}}"
    identifier="email-or-username" password="{{yes}}" texts="{{texts}}" on-submit="{{submit}}"></x-import>
</x-import>
```

A prop that takes an element (a provider's `icon`, a menu item's icon) comes from `renderVals()`:

```js
const icon = (name) => React.createElement('img', { src: 'ds/<folder>/assets/Providers/' + name + '.svg', alt: '' });
return { yes: true, submit: () => {}, providers: [{ label: 'Continue with Google', icon: icon('google'), href: '#google' }] };
```

**Your own markup** around them uses the variables: `var(--background)`, `var(--foreground)`, `var(--primary)`,
`var(--muted-foreground)`, `var(--border)`, `var(--radius-xl)`, `var(--font-sans)`. Write its layout as inline styles: the stylesheet
holds only the utility classes the components use, so another Tailwind class may do nothing. The type classes `text-xs` to `text-3xl`,
`text-display-sm` and `text-display` are there.

**Dark**: put `class="dark"` on the artboard's root element, with `background: var(--background)` and `color: var(--foreground)`.

**Words**: sentence case, short, no exclamation marks and no emoji. A button says what it does. Vietnamese and English are equal: leave room for
the longer one. Icons are Lucide; the bundle carries the few its examples use, under their Lucide names (`HomeIcon`, `SearchIcon`).

---

## Consuming this system (generated — do not edit)

- Namespace: `window.LeanWiseDesign_f2d907`, from `project/components/bundle.js`.
- **Design canvas:** `project/tokens.json`, `project/components/bundle.css`, `project/components/bundle.js`, the fonts under `project/fonts/` and the
  pictures named in "Using LeanWise in a Claude design" above.
- **Slides deck:** the same files.
- Fonts: Geist (`--font-sans`) and Geist Mono (`--font-mono`), in `project/fonts/`.
