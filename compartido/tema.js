// Va en el <head>, después de Tailwind: elige el modo guardado antes de dibujar la página, para que no parpadee
try {
    if (localStorage.getItem('joulescod_unlp_theme') === 'light') document.documentElement.className = 'light';
} catch (e) { /* sin almacenamiento */ }

tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                cyberDark: 'rgb(var(--page) / <alpha-value>)',
                cyberCard: 'rgb(var(--card) / 0.95)',
                cyberBorder: 'rgb(var(--line) / <alpha-value>)',
                neonSalmon: 'rgb(var(--salmon) / <alpha-value>)',
                neonPink: 'rgb(var(--pink) / <alpha-value>)',
                neonCyan: 'rgb(var(--cyan) / <alpha-value>)',
                neonYellow: 'rgb(var(--yellow) / <alpha-value>)',
                neonAmber: 'rgb(var(--y0) / <alpha-value>)',
                year0: 'rgb(var(--y0) / <alpha-value>)',
                year2: 'rgb(var(--y2) / <alpha-value>)',
                year2Line: 'rgb(var(--y2-line) / <alpha-value>)',
                year3: 'rgb(var(--y3) / <alpha-value>)',
                year3Line: 'rgb(var(--y3-line) / <alpha-value>)',
                year4: 'rgb(var(--y4) / <alpha-value>)',
                // En el modo claro se dan vuelta: "white" es el texto y "black" el fondo
                white: 'rgb(var(--ink) / <alpha-value>)',
                black: 'rgb(var(--well) / <alpha-value>)',
                gray: {
                    300: 'rgb(var(--gray-300) / <alpha-value>)',
                    400: 'rgb(var(--gray-400) / <alpha-value>)',
                    500: 'rgb(var(--gray-500) / <alpha-value>)',
                    600: 'rgb(var(--gray-600) / <alpha-value>)',
                    700: 'rgb(var(--gray-700) / <alpha-value>)',
                    800: 'rgb(var(--gray-800) / <alpha-value>)',
                    900: 'rgb(var(--gray-900) / <alpha-value>)',
                },
            },
            // Los textos usan un tono propio: en el modo claro es más oscuro, para que se lea
            textColor: {
                neonSalmon: 'rgb(var(--salmon-text) / <alpha-value>)',
                neonPink: 'rgb(var(--pink-text) / <alpha-value>)',
                neonCyan: 'rgb(var(--cyan-text) / <alpha-value>)',
                neonYellow: 'rgb(var(--yellow-text) / <alpha-value>)',
                neonAmber: 'rgb(var(--y0-text) / <alpha-value>)',
                year0: 'rgb(var(--y0-text) / <alpha-value>)',
                year2: 'rgb(var(--y2-text) / <alpha-value>)',
                year3: 'rgb(var(--y3-text) / <alpha-value>)',
                year4: 'rgb(var(--y4-text) / <alpha-value>)',
                black: 'rgb(var(--on-accent) / <alpha-value>)',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
            },
            boxShadow: {
                'neon-salmon': '0 0 15px rgb(var(--salmon) / 0.35), inset 0 0 10px rgb(var(--salmon) / 0.15)',
                'neon-yellow': '0 0 15px rgb(var(--yellow) / 0.35), inset 0 0 10px rgb(var(--yellow) / 0.15)',
                'neon-amber': '0 0 15px rgb(var(--y0) / 0.35), inset 0 0 10px rgb(var(--y0) / 0.15)',
                'neon-cyan': '0 0 15px rgb(var(--cyan) / 0.35), inset 0 0 10px rgb(var(--cyan) / 0.15)',
                'cyber-card': '0 10px 30px rgb(var(--shadow))',
            }
        }
    }
}
