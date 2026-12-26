/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        'on-primary': 'var(--color-on-primary)',
        ink: 'var(--color-ink)',
        body: 'var(--color-body)',
        mute: 'var(--color-mute)',
        hairline: 'var(--color-hairline)',
        'hairline-strong': 'var(--color-hairline-strong)',
        canvas: 'var(--color-canvas)',
        'canvas-soft': 'var(--color-canvas-soft)',
        'canvas-soft-2': 'var(--color-canvas-soft-2)',
        link: 'var(--color-link)',
        'link-deep': 'var(--color-link-deep)',
        'link-soft': 'var(--color-link-bg-soft)',
        success: 'var(--color-success)',
        error: 'var(--color-error)',
        'error-soft': 'var(--color-error-soft)',
        'error-deep': 'var(--color-error-deep)',
        warning: 'var(--color-warning)',
        'warning-soft': 'var(--color-warning-soft)',
        'warning-deep': 'var(--color-warning-deep)',
        violet: 'var(--color-violet)',
        'violet-soft': 'var(--color-violet-soft)',
        'violet-deep': 'var(--color-violet-deep)',
        cyan: 'var(--color-cyan)',
        'cyan-soft': 'var(--color-cyan-soft)',
        'cyan-deep': 'var(--color-cyan-deep)',
        'highlight-pink': 'var(--color-highlight-pink)',
        'highlight-magenta': 'var(--color-highlight-magenta)'
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'monospace']
      },
      borderRadius: {
        xs: '4px',
        sm: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        'pill-sm': '64px',
        pill: '100px'
      },
      boxShadow: {
        hairline: 'var(--shadow-hairline)',
        subtle: 'var(--shadow-subtle)',
        'soft-stack': 'var(--shadow-soft-stack)',
        'float-stack': 'var(--shadow-float-stack)',
        modal: 'var(--shadow-modal)'
      },
      maxWidth: {
        page: '1200px'
      }
    }
  },
  plugins: []
};
