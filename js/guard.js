// Runs first, from its own file, so the page's security policy can forbid every inline script (30 Nov 2026).
/* clickjacking guard (28 Nov 2026): Underskin never runs inside another site's frame */ if (window.top !== window.self) { document.documentElement.style.display = 'none'; try { window.top.location.replace(window.location.href); } catch (e) {} }
