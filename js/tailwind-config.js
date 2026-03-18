/**
 * Unified Tailwind CSS configuration.
 * Shared across all pages — single source of truth for the design system.
 *
 * Font families:
 *   font-serif / font-heading  →  Cormorant Garamond
 *   font-sans  / font-body     →  Montserrat
 */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        cream:        '#faf8f3',
        'warm-white': '#fffef9',
        'warm-ivory': '#fff9ef',
        charcoal:     '#2c2c2c',
        sage:         '#7a9e7e',
        'dark-sage':  '#4a6b4e',
        'light-sage': '#9dc49e',
        gold:         '#b8962e',
        'light-gold': '#e8c84a',
        bark:         '#3d2b1f',
        parchment:    '#f5f0e8',
      },
      fontFamily: {
        serif:   ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans:    ['Montserrat', 'system-ui', 'sans-serif'],
        heading: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body:    ['Montserrat', 'sans-serif'],
      },
    },
  },
};
