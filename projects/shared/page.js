// Follows the theme picked on the portfolio.
try { document.documentElement.dataset.mode = localStorage.getItem('krish-mode') === 'light' ? 'light' : 'dark'; } catch { /* private browsing */ }
