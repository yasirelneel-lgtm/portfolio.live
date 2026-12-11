/* Portfolio v2 interactions. GSAP, ScrollTrigger and Lenis load from a CDN; every feature still works without them. */
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  if (G && ST) G.registerPlugin(ST);

  /* Contact details are assembled at runtime to keep them away from simple scrapers. */
  const EMAIL = atob('eWFzaXIuaGFtYWRlbG5pbEBnbWFpbC5jb20=');
  const INTRO = calm ? 0 : 1.75; // seconds until the intro curtain lifts (matches styles.css)

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !calm) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    if (G) {
      if (ST) lenis.on('scroll', ST.update);
      G.ticker.add((t) => lenis.raf(t * 1000));
      G.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollToEl = (el, offset = -84) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
    else el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  };
  $$('a[href^="#"]:not([data-case])').forEach((a) => {
    if (a.closest('#menu')) return;
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      scrollToEl(t, id === '#top' ? 0 : -84);
    });
  });

  /* ---------- Toast and clipboard ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = (msg) => {
    const host = $('dialog[open]') || document.body;
    if (toastEl.parentElement !== host) host.append(toastEl);
    toastEl.textContent = msg;
    toastEl.classList.add('is-in');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-in'), 2400);
  };
  const copy = async (text, done) => {
    try { await navigator.clipboard.writeText(text); toast(done); }
    catch { toast('Copy is blocked in this browser. Select the text instead.'); }
  };
  $$('[data-email]').forEach((e) => { e.textContent = EMAIL; });
  $$('[data-email-link]').forEach((e) => { e.href = `mailto:${EMAIL}`; });
  $$('[data-copy]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.copy === 'email') copy(EMAIL, 'Email address copied');
  }));

  /* ---------- Fibre field (WebGL) ---------- */
  const fiber = (() => {
    const canvas = $('#fiber');
    const gl = canvas && canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
    if (!gl) { root.classList.add('no-webgl'); return null; }
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision highp float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform float mob;
vec3 spec(float k){
  vec3 a=vec3(.910,.475,.976),b=vec3(.753,.518,.988),c=vec3(.506,.549,.973),d=vec3(.220,.741,.973),e=vec3(0.,.824,.729);
  if(k<.22)return mix(a,b,k/.22);
  if(k<.52)return mix(b,c,(k-.22)/.30);
  if(k<.80)return mix(c,d,(k-.52)/.28);
  return mix(d,e,(k-.80)/.20);
}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  float asp=r.x/r.y;
  float x=uv.x;
  vec3 col=vec3(.027,.039,.071);
  float cy=mix(.56,.62,mob);
  float fx=mix(.18,.05,mob);
  float spread=mix(.006,.62,smoothstep(fx,1.05,x));
  float bend=(m.y-.5)*.22*exp(-pow((x-m.x)*3.2,2.));
  const int N=34;
  for(int i=0;i<N;i++){
    float fi=float(i)/float(N-1);
    float ph=float(i)*1.71;
    float amp=.035*smoothstep(fx,1.,x);
    float y=cy+(fi-.5)*spread
      +sin(x*(3.+fi*2.5)+t*(.35+fi*.25)+ph)*amp
      +sin(x*7.3-t*.6+ph*2.)*amp*.35
      +bend*(.6+fi*.8);
    float d=abs(uv.y-y)*r.y;
    float pk=pow(.5+.5*sin(x*asp*9.-t*(1.6+fi*.9)+ph*3.),18.);
    float fade=smoothstep(-.05,.35,x)*(.55+.45*smoothstep(fx-.1,fx+.2,x));
    float w=.9+pk*1.6;
    col+=spec(fi)*(w*.9/(d*d*.35+d*1.2+1.))*(.18+pk*.9)*fade;
  }
  float core=exp(-pow((uv.x-fx)*asp*5.,2.)-pow((uv.y-cy)*5.,2.));
  col+=vec3(.55,.58,1.)*core*.22;
  col=1.-exp(-col*1.15);
  col=pow(col,vec3(.95));
  gl_FragColor=vec4(col,1.);
}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) { root.classList.add('no-webgl'); return null; }
    const pr = gl.createProgram();
    gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { root.classList.add('no-webgl'); return null; }
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = { r: gl.getUniformLocation(pr, 'r'), t: gl.getUniformLocation(pr, 't'), m: gl.getUniformLocation(pr, 'm'), mob: gl.getUniformLocation(pr, 'mob') };
    const mouse = { x: .72, y: .5, tx: .72, ty: .5 };
    let scale = 1, visible = true, raf = 0, last = 0, slow = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr * scale));
      canvas.height = Math.max(1, Math.round(h * dpr * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.r, canvas.width, canvas.height);
      gl.uniform1f(U.mob, w < 960 ? 1 : 0);
    };
    const frame = (now) => {
      raf = 0;
      mouse.x += (mouse.tx - mouse.x) * .05;
      mouse.y += (mouse.ty - mouse.y) * .05;
      gl.uniform1f(U.t, now / 1000);
      gl.uniform2f(U.m, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Adaptive resolution: drop render scale on slow machines.
      if (last) {
        const dt = now - last;
        slow = dt > 24 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 20 && scale > .5) { scale -= .15; slow = 0; resize(); }
      }
      last = now;
      if (visible && !calm && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const play = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    resize();
    addEventListener('resize', resize);
    addEventListener('pointermove', (e) => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; }, { passive: true });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) play(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
    play();
    return { play };
  })();

  /* ---------- Split headings into words ---------- */
  const split = (el) => {
    const out = [];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part;
            w.append(s); frag.append(w); out.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return out;
  };

  /* ---------- Hero load sequence ---------- */
  const title = $('.hero__title');
  const words = split(title);
  title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
  words.forEach((w, i) => w.style.setProperty('--d', (INTRO + .55 + i * .07).toFixed(2)));
  title.classList.add('is-lit');
  if (G && !calm) {
    G.from(words, { yPercent: 115, rotate: 4, duration: 1.15, ease: 'expo.out', stagger: .055, delay: INTRO - .1 });
    G.from(['.status', '.hero__lede', '.hero__cta > *'], { y: 26, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, delay: INTRO + .25 });
    G.from('.lens', { scale: .86, opacity: 0, duration: 1.6, ease: 'expo.out', delay: INTRO + .1 });
    G.from('.hud__cell', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .07, delay: INTRO + .5 });
    G.from('.nav', { y: -30, opacity: 0, duration: 1, ease: 'expo.out', delay: INTRO + .2 });
  }

  /* ---------- Section headings rise as they enter ---------- */
  $$('[data-reveal]').forEach((h) => {
    const ws = split(h);
    if (!G || !ST || calm) return;
    G.from(ws, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
  });
  if (G && ST && !calm) {
    $$('.head > p, .disc__head > p, .contact__sub, .contact__row').forEach((el) => {
      G.from(el, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    G.from('.mx', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: '.matrix', start: 'top 82%', once: true } });
    G.from('.venture__card', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.venture', start: 'top 84%', once: true } });
    G.from('.cap', { x: 24, opacity: 0, duration: .9, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: '.cap-list', start: 'top 84%', once: true } });
    G.from('.lab-card-tile', { y: 36, opacity: 0, duration: .9, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: '.labs-grid', start: 'top 84%', once: true } });
    G.from('.cred-list li', { x: 30, opacity: 0, duration: .9, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: '.cred-list', start: 'top 82%', once: true } });
    G.from('.cred-lead', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.creds', start: 'top 82%', once: true } });
  }

  /* ---------- Telemetry HUD ---------- */
  const cells = $$('.hud__cell');
  const read = $('.hud__read');
  cells.forEach((c) => c.addEventListener('click', () => {
    cells.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
    if (G && !calm) {
      G.fromTo(read, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .5, ease: 'expo.out' });
    }
    read.textContent = c.dataset.read;
  }));
  if (!calm) {
    const vals = $$('.hud__val');
    const fmt = (e, v) => `${e.dataset.prefix || ''}${v.toFixed(+e.dataset.dec || 0)}${e.dataset.suffix || ''}`;
    vals.forEach((e) => { e.textContent = fmt(e, 0); });
    setTimeout(() => {
      const start = performance.now(), dur = 1800;
      const tick = (now) => {
        const t = Math.min((now - start) / dur, 1), k = 1 - (1 - t) ** 4;
        vals.forEach((e) => { e.textContent = fmt(e, +e.dataset.count * k); });
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, (INTRO + .6) * 1000);
  }

  /* ---------- Disciplines: pinned horizontal run on wide screens ---------- */
  const disc = $('.disc'), track = $('.disc__track'), rail = $('.disc__rail');
  const setRail = (p) => rail.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(4));
  track.addEventListener('scroll', () => setRail(track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth)), { passive: true });
  if (G && ST && !calm) {
    const mm = G.matchMedia();
    mm.add('(min-width: 900px)', () => {
      disc.classList.add('is-pinned');
      const last = track.lastElementChild;
      const pad = () => parseFloat(getComputedStyle(track).paddingLeft) || 56;
      const dist = () => Math.max(0, last.offsetLeft + last.offsetWidth - track.clientWidth + pad());
      const tw = G.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: disc, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: .8, invalidateOnRefresh: true,
          onUpdate: (self) => setRail(self.progress),
        },
      });
      // Panels drift slightly against the track for depth.
      $$('.panel__art', track).forEach((a) => {
        G.fromTo(a, { x: 40 }, { x: -40, ease: 'none', scrollTrigger: { trigger: a.closest('.panel'), containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
      });
      return () => { disc.classList.remove('is-pinned'); G.set(track, { clearProps: 'transform' }); };
    });
  } else {
    track.style.position = 'relative';
  }

  /* ---------- As-built drawings. Positions are percent of the stage: [x, y, mobile x, mobile y]. ---------- */
  const DRAWINGS = {
    wms: {
      nodes: {
        erp: ['Oracle ERP', [12, 50, 24, 10], 'The host system. Item, order and stock data flow to and from the WMS under the agreed interface design.'],
        vpn: ['IPsec VPN', [34, 50, 76, 10], 'A secure site-to-site tunnel carrying ERP traffic between the host and the WMS.'],
        wms: ['EPG LFS V9', [57, 50, 50, 37], 'The warehouse management core: putaway, picking, automated replenishment and inventory, specified through FSD and IFD documents.'],
        ts: ['TIMESQUARE', [57, 14, 22, 63], 'The logistics control tower that gives operations one live view of warehouse activity.'],
        rf: ['RF terminals', [57, 86, 78, 63], 'Handheld scanners reading EAN128 labels, so stock moves are recorded at the shelf.'],
        sites: ['4 warehouses', [87, 86, 50, 90], 'Four facilities taken live, each reconciled with a wall-to-wall inventory count.'],
      },
      links: [['erp', 'vpn', 1], ['vpn', 'wms', 1], ['wms', 'ts'], ['wms', 'rf'], ['rf', 'sites']],
    },
    ktn: {
      nodes: {
        ktn: ['KTN DC, Khartoum', [13, 50, 50, 8], 'The redesigned primary site, rebuilt around all-flash storage and clustered compute.'],
        san: ['Dorado 6000 FC SAN', [38, 15, 22, 30], 'Huawei OceanStor Dorado 6000 all-flash array on a Fibre Channel fabric.'],
        esx: ['VMware ESXi', [38, 85, 78, 30], 'ESXi compute clusters under vCenter, with HA and DRS for workload continuity.'],
        fw: ['3 HA firewalls', [38, 50, 50, 51], 'Three high-availability firewall clusters protecting the data center edge.'],
        dwdm: ['Optical DWDM', [63, 50, 50, 71], 'The inter-DC optical link that carries recovery traffic between the two sites.'],
        port: ['Port Sudan DC', [87, 50, 50, 92], 'The second site, with failover validated across the link.'],
      },
      links: [['ktn', 'san'], ['ktn', 'esx'], ['ktn', 'fw'], ['fw', 'dwdm', 1], ['dwdm', 'port', 1]],
    },
    cloud: {
      nodes: {
        ad: ['AD DS, on-premises', [12, 50, 24, 10], 'Existing Active Directory stayed the source of identity throughout the move.'],
        sync: ['Azure AD Connect', [36, 50, 76, 10], 'Hybrid sync kept on-premises and cloud identities aligned, so nobody lost access at cutover.'],
        entra: ['Entra ID', [60, 50, 50, 37], 'Cloud identity with RBAC and MFA applied across the tenant.'],
        m365: ['M365 Enterprise', [87, 16, 22, 63], 'Mail, Teams and SharePoint Online for the full user base.'],
        intune: ['Intune MDM', [87, 84, 78, 63], 'Device enrollment and policy management across the estate.'],
        users: ['1,000+ users', [87, 50, 50, 90], 'Moved with 100% adoption and zero unscheduled downtime.'],
      },
      links: [['ad', 'sync', 1], ['sync', 'entra', 1], ['entra', 'm365'], ['entra', 'intune'], ['m365', 'users'], ['intune', 'users']],
    },
    aidoms: {
      nodes: {
        dash: ['Approval gate', [50, 10, 50, 7], 'Human-in-the-loop approval boundary: every proposed output, deployment or outbound action stops here for explicit review and sign-off.'],
        orch: ['Bashkatib (COO)', [50, 48, 50, 27], 'LangGraph state-machine coordinator translating objectives into phased work orders, routing tasks across functional domains and enforcing quality checks.'],
        rev: ['Market Research', [13, 28, 22, 47], 'Automated digital presence research pipeline (409 Milton SMB records audited) and structured scoping templates.'],
        eng: ['Solutions Delivery', [14, 64, 78, 47], 'Prototypes Astro, Next.js and EdTech testbeds (including Project Hafiz) with automated Playwright multi-viewport QA.'],
        res: ['Technical Planning', [23, 89, 22, 63], 'Technical feasibility studies, PRD/HLD/LLD specifications and continuous NotebookLM source staging.'],
        mkt: ['Brand Systems', [50, 89, 78, 63], 'Maintains visual standards, architecture documentation and static site builds for sagittariusit.ca.'],
        cs: ['Service Ops', [77, 89, 22, 79], 'Models post-delivery onboarding checklists, milestone tracking and Notion tracker workflows.'],
        fin: ['Finance & Legal', [87, 64, 78, 79], 'Service packaging models, budget tracking and Canadian PIPEDA/CASL legal compliance checklists.'],
        sec: ['Cyber Security', [87, 28, 50, 93], 'Security governance, privacy hygiene checks and hardening audits across every release candidate.'],
      },
      links: [['dash', 'orch', 1], ['orch', 'rev'], ['orch', 'eng'], ['orch', 'res'], ['orch', 'mkt'], ['orch', 'cs'], ['orch', 'fin'], ['orch', 'sec']],
    },
    aiexec: {
      nodes: {
        gate: ['Approval gate', [50, 13, 50, 8], 'Safety boundary halting emails, calendar edits, commits and deployments until explicitly approved in the dashboard or self-chat.'],
        dash: ['Command Center', [50, 48, 50, 46], '15-module self-hosted web dashboard unifying daily briefings, calendars, task trackers, telemetry, Obsidian graph view and approval controls.'],
        wa: ['WhatsApp 24/7', [16, 22, 76, 27], 'Gemini-powered mobile assistant strictly scoped to verified self-chat for live 7-day schedule checks and morning briefing summaries.'],
        bash: ['AIDOMS Bridge', [84, 22, 24, 27], 'Integration bridge connecting personal executive workflows with the internal AIDOMS LangGraph prototype for unified status visibility.'],
        sync: ['Workspace and MAPI', [16, 62, 24, 65], 'Two-way sync across dual Gmail accounts, local Outlook MAPI work mail, Google Calendar, Google Tasks and Notion trackers.'],
        brain: ['Obsidian RAG', [33, 87, 76, 65], 'P.A.R.A. Second Brain knowledge vault with an interactive D3.js force graph and automated Google NotebookLM source staging.'],
        pve: ['Proxmox VE', [67, 87, 24, 86], 'Virtualization host running three isolated Debian 12 containers for cloud automation, static portfolio serving and engineering testbeds.'],
        edge: ['Zero Trust edge', [84, 62, 76, 86], 'Cloudflare Tunnel edge gateway paired with a Tailscale WireGuard mesh for encrypted remote access across workstation, laptop and mobile.'],
      },
      links: [['gate', 'dash', 1], ['gate', 'bash', 1], ['dash', 'pve', 1], ['pve', 'edge', 1], ['wa', 'gate'], ['wa', 'dash'], ['sync', 'dash'], ['brain', 'dash']],
    },
  };
  const NS = 'http://www.w3.org/2000/svg';
  const small = matchMedia('(max-width: 760px)');
  const redraws = [];

  $$('[data-stage]').forEach((stage) => {
    const d = DRAWINGS[stage.dataset.stage];
    const readout = stage.parentElement.querySelector('.stage__read');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const gid = `spec-${stage.dataset.stage}`;
    svg.style.setProperty('--key', `url(#${gid})`);
    svg.innerHTML = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0"><stop offset="0" stop-color="#E879F9"/><stop offset=".22" stop-color="#C084FC"/><stop offset=".52" stop-color="#818CF8"/><stop offset=".8" stop-color="#38BDF8"/><stop offset="1" stop-color="#00D2BA"/></linearGradient></defs>`;
    stage.append(svg);
    const grad = svg.querySelector('linearGradient');

    const lines = [];
    d.links.forEach(([a, b, key]) => {
      ['base', 'pulse'].forEach((kind) => {
        const l = document.createElementNS(NS, 'line');
        if (key) l.classList.add('key');
        if (kind === 'pulse') { l.classList.add('pulse'); l.style.animationDelay = `${-Math.random() * 2.6}s`; }
        l.dataset.a = a; l.dataset.b = b;
        svg.append(l);
        lines.push(l);
      });
    });
    const draw = () => {
      const o = small.matches ? 2 : 0;
      grad.setAttribute('x2', small.matches ? 0 : 100);
      grad.setAttribute('y2', small.matches ? 100 : 0);
      lines.forEach((l) => {
        const p = d.nodes[l.dataset.a][1], q = d.nodes[l.dataset.b][1];
        l.setAttribute('x1', p[o]); l.setAttribute('y1', p[o + 1]);
        l.setAttribute('x2', q[o]); l.setAttribute('y2', q[o + 1]);
      });
    };
    draw();
    redraws.push(draw);

    const buttons = Object.entries(d.nodes).map(([id, [label, pos]], n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'node';
      b.textContent = label;
      b.style.cssText = `--x:${pos[0]}%;--y:${pos[1]}%;--mx:${pos[2]}%;--my:${pos[3]}%;--n:${n}`;
      b.addEventListener('click', () => select(id));
      b.dataset.id = id;
      stage.append(b);
      return b;
    });
    const select = (id) => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      lines.forEach((l) => l.classList.toggle('on', l.dataset.a === id || l.dataset.b === id));
      const [label, , text] = d.nodes[id];
      readout.innerHTML = '';
      const strong = document.createElement('b');
      strong.textContent = `${label}. `;
      readout.append(strong, text);
    };
    select(Object.keys(d.nodes)[0]);
  });
  small.addEventListener('change', () => redraws.forEach((f) => f()));

  /* ---------- Case study tabs ---------- */
  const tablist = $('.tabs');
  const ink = $('.tabs__ink');
  const tabs = $$('[role="tab"]', tablist);
  const panels = $$('.case');
  const moveInk = () => {
    const t = tabs.find((x) => x.getAttribute('aria-selected') === 'true');
    if (!t || !t.offsetWidth) return;
    ink.style.width = `${t.offsetWidth}px`;
    ink.style.transform = `translateX(${t.offsetLeft}px)`;
  };
  let casesSeen = false;
  const openCase = (id, focus) => {
    tabs.forEach((t) => {
      const on = t.getAttribute('aria-controls') === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on) {
        if (focus) t.focus();
        const l = t.offsetLeft - 8, rr = l + t.offsetWidth + 16;
        if (l < tablist.scrollLeft || rr > tablist.scrollLeft + tablist.clientWidth) tablist.scrollTo({ left: l, behavior: calm ? 'auto' : 'smooth' });
      }
    });
    panels.forEach((p) => {
      const on = p.id === id;
      p.hidden = !on;
      p.classList.remove('is-in');
      if (on && casesSeen && !calm) { void p.offsetWidth; p.classList.add('is-in'); }
    });
    moveInk();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      const id = t.getAttribute('aria-controls');
      openCase(id);
      history.replaceState(null, '', `#${id}`);
    });
    t.addEventListener('keydown', (e) => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      const next = tabs[(n + tabs.length) % tabs.length];
      openCase(next.getAttribute('aria-controls'), true);
    });
  });
  addEventListener('resize', moveInk);
  document.fonts && document.fonts.ready.then(moveInk);
  new IntersectionObserver(([en], ob) => {
    if (!en.isIntersecting) return;
    casesSeen = true;
    const cur = panels.find((p) => !p.hidden);
    if (cur && !calm) cur.classList.add('is-in');
    ob.disconnect();
  }, { threshold: .2 }).observe($('.cases'));

  const fromHash = () => {
    const id = location.hash.slice(1);
    if (!panels.some((p) => p.id === id)) return false;
    openCase(id);
    scrollToEl($('#case-studies'));
    return true;
  };
  if (!fromHash()) openCase('case-wms');
  addEventListener('hashchange', fromHash);
  $$('[data-case]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    casesSeen = true;
    openCase(a.dataset.case);
    history.replaceState(null, '', `#${a.dataset.case}`);
    scrollToEl($('#case-studies'));
  }));

  /* ---------- Career spine and year ---------- */
  const roles = $('.roles'), roleEls = $$('.role'), yearEl = $('[data-year]');
  let curYear = yearEl.textContent;
  const career = () => {
    const vh = innerHeight, line = vh * .55;
    const r = roles.getBoundingClientRect();
    roles.style.setProperty('--fill', Math.max(0, Math.min(1, (line - r.top) / r.height)).toFixed(4));
    let active = roleEls[0];
    roleEls.forEach((el) => {
      const on = el.getBoundingClientRect().top < line;
      el.classList.toggle('is-on', on);
      if (on) active = el;
    });
    const y = active.dataset.y;
    if (y !== curYear) {
      curYear = y;
      yearEl.classList.add('is-swap');
      setTimeout(() => { yearEl.textContent = y; yearEl.classList.remove('is-swap'); }, calm ? 0 : 180);
    }
  };

  /* ---------- Nav state, progress and scroll spy ---------- */
  const navWrap = $('.nav-wrap'), bar = $('.progress');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    navWrap.classList.toggle('is-solid', y > 40);
    const dialogOpen = !!$('dialog[open]');
    if (!dialogOpen) navWrap.classList.toggle('is-hidden', y > 500 && y > lastY + 2);
    if (y < lastY - 2) navWrap.classList.remove('is-hidden');
    lastY = y;
    bar.style.setProperty('--p', (y / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4));
    career();
  };
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; onScroll(); });
  }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  const links = $$('.nav__links a');
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    links.forEach((a) => {
      if (a.getAttribute('href') === `#${en.target.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const t = $(a.getAttribute('href')); if (t) spy.observe(t); });

  /* ---------- Enterprise IT Labs category filter ---------- */
  const labFilters = $$('.lab-filter');
  const labCards = $$('.lab-card-tile');
  labFilters.forEach((btn) => btn.addEventListener('click', () => {
    const cat = btn.dataset.cat;
    labFilters.forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    labCards.forEach((card) => {
      card.hidden = cat !== 'all' && card.dataset.cat !== cat;
    });
    if (ST) ST.refresh();
  }));

  /* ---------- Endorsements ---------- */
  const quotes = $$('.quote'), dots = $$('.quotes__dots button');
  let q = 0;
  const showQ = (n) => {
    q = (n + quotes.length) % quotes.length;
    quotes.forEach((el, i) => { el.classList.toggle('is-on', i === q); el.setAttribute('aria-hidden', String(i !== q)); });
    dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === q)));
  };
  $$('[data-q]').forEach((b) => b.addEventListener('click', () => showQ(q + +b.dataset.q)));
  dots.forEach((d, i) => d.addEventListener('click', () => showQ(i)));
  showQ(0);

  /* ---------- Cursor, magnetic buttons, lens tilt ---------- */
  if (fine && !calm) {
    root.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
    const p = { x: innerWidth / 2, y: innerHeight / 2 }, rp = { ...p };
    addEventListener('pointermove', (e) => { p.x = e.clientX; p.y = e.clientY; }, { passive: true });
    addEventListener('pointerdown', () => cur.classList.add('is-down'));
    addEventListener('pointerup', () => cur.classList.remove('is-down'));
    document.addEventListener('pointerover', (e) => cur.classList.toggle('is-hover', !!e.target.closest('a, button, label, [role="tab"]')));
    const loop = () => {
      rp.x += (p.x - rp.x) * .18; rp.y += (p.y - rp.y) * .18;
      dot.style.transform = `translate(${p.x}px, ${p.y}px)`;
      ring.style.transform = `translate(${rp.x}px, ${rp.y}px)`;
      requestAnimationFrame(loop);
    };
    loop();

    $$('.magnet').forEach((m) => {
      m.addEventListener('pointermove', (e) => {
        const r = m.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        m.style.transform = `translate(${dx * .22}px, ${dy * .32}px)`;
      });
      m.addEventListener('pointerleave', () => { m.style.transform = ''; });
    });

    const lens = $('[data-tilt]'), hero = $('.hero');
    hero.addEventListener('pointermove', (e) => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      lens.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 12}deg)`;
    });
    hero.addEventListener('pointerleave', () => { lens.style.transform = ''; });
  }

  /* ---------- Dialogs ---------- */
  const openD = (d) => {
    d.showModal();
    if (lenis) lenis.stop();
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-in')));
  };
  const closeD = (d, then) => {
    if (toastEl.parentElement === d) document.body.append(toastEl);
    d.classList.remove('is-in');
    setTimeout(() => { d.close(); if (lenis) lenis.start(); if (then) then(); }, calm ? 0 : 420);
  };
  const drawer = $('#drawer'), menu = $('#menu');
  $$('[data-open-drawer]').forEach((b) => b.addEventListener('click', () => openD(drawer)));
  $('[data-open-menu]').addEventListener('click', () => openD(menu));
  [drawer, menu].forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) closeD(d); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeD(d); });
  });
  $$('a', menu).forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = $(a.getAttribute('href'));
    closeD(menu, () => scrollToEl(target));
  }));

  /* ---------- Lead form: composes an email in the visitor's chosen app ---------- */
  const form = $('#lead');
  const done = $('#lead-done');
  let draft = '';
  const rules = {
    name: [(v) => v.length > 1, 'Enter your name.'],
    email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email, like name@company.com.'],
    subject: [(v) => v.length > 2, 'Enter the role or program you have in mind.'],
    message: [(v) => v.length > 9, 'Add a short message of at least 10 characters.'],
  };
  const check = (name) => {
    const el = form.elements[name];
    const [ok, msg] = rules[name];
    const pass = ok(el.value.trim());
    el.setAttribute('aria-invalid', String(!pass));
    $(`#${el.getAttribute('aria-describedby')}`).textContent = pass ? '' : msg;
    return pass;
  };
  Object.keys(rules).forEach((n) => {
    const el = form.elements[n];
    el.addEventListener('blur', () => { if (el.value) check(n); });
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(n); });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((n) => !check(n));
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    const v = (n) => form.elements[n].value.trim();
    const su = `[Portfolio enquiry] ${v('subject')}`;
    const body = `Name: ${v('name')}\nEmail: ${v('email')}\nRole or program: ${v('subject')}\n\n${v('message')}`;
    draft = `To: ${EMAIL}\nSubject: ${su}\n\n${body}`;
    const enc = encodeURIComponent;
    const urls = {
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(EMAIL)}&su=${enc(su)}&body=${enc(body)}`,
      outlook: `https://outlook.live.com/mail/0/deeplink/compose?to=${enc(EMAIL)}&subject=${enc(su)}&body=${enc(body)}`,
      mailto: `mailto:${EMAIL}?subject=${enc(su)}&body=${enc(body)}`,
    };
    $('#l-gmail').href = urls.gmail;
    $('#l-outlook').href = urls.outlook;
    $('#l-mailto').href = urls.mailto;
    done.hidden = false;
    done.focus();
    const ch = v('channel');
    if (ch === 'mailto') location.href = urls.mailto;
    else window.open(urls[ch], '_blank', 'noopener,noreferrer');
  });
  $('#l-copy').addEventListener('click', () => copy(draft, 'Message copied'));

  /* Recalculate pinned lengths once fonts and images settle. */
  addEventListener('load', () => { if (ST) ST.refresh(); moveInk(); });
})();
