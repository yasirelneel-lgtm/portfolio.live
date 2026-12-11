/* Portfolio v2 — Enterprise IT Lab Detail Page Interactions & Mermaid Rendering */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Mermaid initialization (crisp SVG text labels, dark optical-fibre theme) */
  if (window.mermaid) {
    window.mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'loose',
      fontFamily: 'Geist, Inter, system-ui, sans-serif',
      themeVariables: {
        darkMode: true,
        background: '#0C1120',
        primaryColor: '#161E34',
        primaryTextColor: '#ECE8E1',
        primaryBorderColor: '#818CF8',
        secondaryColor: '#11192E',
        secondaryTextColor: '#ECE8E1',
        secondaryBorderColor: '#38BDF8',
        tertiaryColor: '#1A233D',
        tertiaryTextColor: '#ECE8E1',
        lineColor: '#9AA3B8',
        textColor: '#ECE8E1',
        mainBkg: '#161E34',
        nodeBorder: '#818CF8',
        clusterBkg: '#0A0F1D',
        clusterBorder: '#475569',
        edgeLabelBackground: '#0C1120',
        fontSize: '14px',
      },
      flowchart: {
        curve: 'basis',
        htmlLabels: false,
        useMaxWidth: true,
        nodeSpacing: 36,
        rankSpacing: 48,
        padding: 14,
      },
    });
    const renderDiagrams = () => window.mermaid.run({ querySelector: '.mermaid' }).catch(() => {});
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(renderDiagrams);
    else renderDiagrams();
  }

  /* Copy buttons on code blocks */
  $$('.code-copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.parentElement.querySelector('code');
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code.textContent);
        const orig = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = orig; }, 1600);
      } catch {
        btn.textContent = 'Select text';
      }
    });
  });

  /* TOC scroll spy */
  const tocLinks = $$('.lab-toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        tocLinks.forEach((a) => {
          if (a.getAttribute('href') === `#${en.target.id}`) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-18% 0px -70% 0px' });
    tocLinks.forEach((a) => {
      const target = $(a.getAttribute('href'));
      if (target) spy.observe(target);
    });
  }
})();
