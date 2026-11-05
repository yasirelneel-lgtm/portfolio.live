/* Executive portfolio interactions. No dependencies. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Contact details are assembled at runtime to keep them away from simple scrapers. */
  const EMAIL = atob('eWFzaXIuaGFtYWRlbG5pbEBnbWFpbC5jb20=');
  const LINKEDIN = 'https://www.linkedin.com/in/yasir-hamadelnil';

  /* Toast and clipboard */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = (msg) => {
    // Inside a modal dialog the page toast sits below the top layer, so move it in.
    const host = $('dialog[open]') || document.body;
    if (toastEl.parentElement !== host) host.append(toastEl);
    toastEl.textContent = msg;
    toastEl.classList.add('is-in');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-in'), 2400);
  };
  const copy = async (text, done) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(done);
    } catch {
      toast('Copy is blocked in this browser. Select the text instead.');
    }
  };

  $$('[data-email]').forEach((e) => { e.textContent = EMAIL; });
  $$('[data-email-link]').forEach((e) => { e.href = `mailto:${EMAIL}`; });
  $$('[data-copy]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.copy === 'email') copy(EMAIL, 'Email address copied');
  }));


  /* Telemetry HUD */
  const cells = $$('.hud__cell');
  const read = $('.hud__read');
  cells.forEach((c) => c.addEventListener('click', () => {
    cells.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
    read.textContent = c.dataset.read;
  }));
  if (!calm) {
    const start = performance.now(), dur = 1300;
    const vals = $$('.hud__val');
    const fmt = (e, v) => `${e.dataset.prefix || ''}${v.toFixed(+e.dataset.dec || 0)}${e.dataset.suffix || ''}`;
    const tick = (now) => {
      const t = Math.min((now - start) / dur, 1), k = 1 - (1 - t) ** 4;
      vals.forEach((e) => { e.textContent = fmt(e, +e.dataset.count * k); });
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* As-built drawings. Positions are percent of the stage: [x, y, mobile x, mobile y]. */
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
        dash: ['Executive dashboard', [50, 10, 50, 7], 'One real-time view of what the fleet is doing and what needs a decision.'],
        orch: ['Orchestrator', [50, 48, 50, 27], 'Routes work to each department and keeps a single chain of command.'],
        rev: ['RevOps', [12, 28, 22, 47], 'Prospecting and pipeline work.'],
        eng: ['Engineering', [12, 66, 78, 47], 'Builds and ships client and internal systems.'],
        res: ['Research', [30, 90, 22, 63], 'Market and technical research for proposals and delivery.'],
        mkt: ['Marketing', [50, 90, 78, 63], 'Brand content and campaigns.'],
        cs: ['Client Success', [70, 90, 22, 79], 'Client follow-through after delivery.'],
        fin: ['Finance', [88, 66, 78, 79], 'Tracking of costs, invoices and monthly numbers.'],
        sec: ['Security', [88, 28, 50, 93], 'Cyber security and governance checks across the fleet.'],
      },
      links: [['dash', 'orch', 1], ['orch', 'rev'], ['orch', 'eng'], ['orch', 'res'], ['orch', 'mkt'], ['orch', 'cs'], ['orch', 'fin'], ['orch', 'sec']],
    },
  };
  const NS = 'http://www.w3.org/2000/svg';
  const small = matchMedia('(max-width: 680px)');
  const stages = [];

  $$('[data-stage]').forEach((stage) => {
    const d = DRAWINGS[stage.dataset.stage];
    const readout = stage.parentElement.querySelector('.stage__read');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const gid = `chroma-${stage.dataset.stage}`; // unique: a shared id breaks when its first panel is hidden
    svg.style.setProperty('--key', `url(#${gid})`);
    svg.innerHTML = '<defs><linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0" stop-color="#E879F9"/><stop offset=".22" stop-color="#C084FC"/><stop offset=".52" stop-color="#818CF8"/><stop offset=".8" stop-color="#38BDF8"/><stop offset="1" stop-color="#00D2BA"/></linearGradient></defs>';
    stage.append(svg);

    const lines = d.links.map(([a, b, key]) => {
      const l = document.createElementNS(NS, 'line');
      if (key) l.classList.add('key');
      l.dataset.a = a; l.dataset.b = b;
      svg.append(l);
      return l;
    });
    const grad = svg.querySelector('linearGradient');
    const draw = () => lines.forEach((l) => {
      const o = small.matches ? 2 : 0;
      // Run the gradient along the drawing's main axis so key links show the full spectrum.
      grad.setAttribute('x2', small.matches ? 0 : 100);
      grad.setAttribute('y2', small.matches ? 100 : 0);
      const p = d.nodes[l.dataset.a][1], q = d.nodes[l.dataset.b][1];
      l.setAttribute('x1', p[o]); l.setAttribute('y1', p[o + 1]);
      l.setAttribute('x2', q[o]); l.setAttribute('y2', q[o + 1]);
    });
    draw();
    stages.push(draw);

    const buttons = Object.entries(d.nodes).map(([id, [label, pos, text]]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'node';
      b.textContent = label;
      b.style.cssText = `--x:${pos[0]}%;--y:${pos[1]}%;--mx:${pos[2]}%;--my:${pos[3]}%`;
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
  small.addEventListener('change', () => stages.forEach((f) => f()));

  /* Case study tabs */
  const tabs = $$('[role="tab"]');
  const panels = $$('[role="tabpanel"]');
  const openCase = (id, focus) => {
    tabs.forEach((t) => {
      const on = t.getAttribute('aria-controls') === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panels.forEach((p) => { p.hidden = p.id !== id; });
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
  const fromHash = () => {
    const id = location.hash.slice(1);
    if (!panels.some((p) => p.id === id)) return false;
    openCase(id);
    $('#case-studies').scrollIntoView();
    return true;
  };
  if (!fromHash()) openCase('case-wms');
  addEventListener('hashchange', fromHash);
  $$('[data-case]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    openCase(a.dataset.case);
    history.replaceState(null, '', `#${a.dataset.case}`);
    $('#case-studies').scrollIntoView();
  }));

  /* Dialogs: native modal behavior, animated in and out */
  const open = (d) => { d.showModal(); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-in'))); };
  const close = (d, then) => {
    if (toastEl.parentElement === d) document.body.append(toastEl);
    d.classList.remove('is-in');
    setTimeout(() => { d.close(); if (then) then(); }, calm ? 0 : 280);
  };
  const drawer = $('#drawer'), menu = $('#menu');
  $$('[data-open-drawer]').forEach((b) => b.addEventListener('click', () => open(drawer)));
  $('[data-open-menu]').addEventListener('click', () => open(menu));
  [drawer, menu].forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) close(d); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); close(d); });
  });
  $$('a', menu).forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = $(a.getAttribute('href'));
    close(menu, () => target.scrollIntoView());
  }));

  /* Lead form: composes an email in the visitor's chosen app */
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
    const q = encodeURIComponent;
    const urls = {
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${q(EMAIL)}&su=${q(su)}&body=${q(body)}`,
      outlook: `https://outlook.live.com/mail/0/deeplink/compose?to=${q(EMAIL)}&subject=${q(su)}&body=${q(body)}`,
      mailto: `mailto:${EMAIL}?subject=${q(su)}&body=${q(body)}`,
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

  /* Current section in the nav */
  const links = $$('.nav__links a');
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    links.forEach((a) => {
      if (a.getAttribute('href') === `#${en.target.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-40% 0px -55% 0px' });
  links.forEach((a) => spy.observe($(a.getAttribute('href'))));
})();
