/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        'primary-soft': 'var(--color-primary-soft)',
        'primary-deep': 'var(--color-primary-deep)',
        'accent-pink': 'var(--color-accent-pink)',
        'highlight-yellow': 'var(--color-highlight-yellow)',
        'event-mint': 'var(--color-event-mint)',
        'event-purple': 'var(--color-event-purple)',
        'event-success': 'var(--color-event-success)',
        'event-warning': 'var(--color-event-warning)',
        ink: 'var(--color-ink)',
        'ink-soft': 'var(--color-ink-soft)',
        'ink-muted': 'var(--color-ink-muted)',
        'ink-faint': 'var(--color-ink-faint)',
        canvas: 'var(--color-canvas)',
        'surface-1': 'var(--color-surface-1)',
        hairline: 'var(--color-hairline)'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'monospace']
      },
      borderRadius: {
        none: '0px',
        xs: '4px',
        sm: '6px',
        md: '8px',
        lg: '12px',
        xl: '32px',
        full: '9999px'
      },
      boxShadow: {
        modal: 'var(--shadow-modal)'
      },
      maxWidth: {
        page: '1200px'
      }
    }
  },
  plugins: []
};
