// ─── HTML Export Engine ──────────────────────────────────────────────────────
// Converts funnel blocks into a standalone, deployable HTML file

const blockToHTML = (block) => {
  const d = block.data
  switch (block.type) {
    case 'hero': return `
<section style="background:linear-gradient(135deg,${d.bgColor} 0%,#302b63 50%,#24243e 100%);padding:90px 24px;text-align:center;position:relative;overflow:hidden;">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0%,${d.accentColor}22 0%,transparent 70%);pointer-events:none;"></div>
  <div style="position:relative;max-width:860px;margin:0 auto;">
    <span style="background:${d.accentColor}22;border:1px solid ${d.accentColor}66;color:${d.accentColor};padding:7px 20px;border-radius:50px;font-size:13px;font-weight:700;letter-spacing:1px;">${d.badge}</span>
    <h1 style="color:${d.textColor};font-size:clamp(2rem,5vw,3.8rem);font-weight:900;margin:28px 0 20px;line-height:1.1;">${d.headline}</h1>
    <p style="color:#ccc;font-size:1.2rem;margin-bottom:40px;line-height:1.7;max-width:680px;margin-left:auto;margin-right:auto;">${d.subheadline}</p>
    <a href="${d.ctaLink}" style="display:inline-block;background:linear-gradient(135deg,${d.accentColor},#e67e22);color:#fff;padding:20px 56px;border-radius:50px;font-size:1.1rem;font-weight:800;text-decoration:none;box-shadow:0 10px 40px ${d.accentColor}55;transition:transform .2s;"
      onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform='scale(1)'">${d.cta}</a>
    <p style="color:#888;font-size:13px;margin-top:18px;">${d.subCta}</p>
  </div>
</section>`

    case 'benefits': return `
<section style="background:${d.bgColor};padding:80px 24px;">
  <div style="max-width:960px;margin:0 auto;">
    <h2 style="text-align:center;font-size:2.2rem;font-weight:800;margin-bottom:56px;color:#1a1a2e;">${d.title}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:28px;">
      ${d.items.map(item => `
      <div style="background:#fff;border:1px solid #f0f0f0;border-radius:20px;padding:32px 24px;box-shadow:0 6px 30px rgba(0,0,0,.07);text-align:center;transition:transform .2s;"
        onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='none'">
        <div style="font-size:3rem;margin-bottom:14px;">${item.icon}</div>
        <h3 style="color:#1a1a2e;font-size:1.1rem;font-weight:700;margin-bottom:10px;">${item.title}</h3>
        <p style="color:#666;font-size:.9rem;line-height:1.6;">${item.desc}</p>
      </div>`).join('')}
    </div>
  </div>
</section>`

    case 'video': return `
<section style="background:linear-gradient(135deg,${d.bgColor},#302b63);padding:80px 24px;text-align:center;">
  <div style="max-width:820px;margin:0 auto;">
    <h2 style="color:#fff;font-size:2rem;font-weight:800;margin-bottom:12px;">${d.title}</h2>
    <p style="color:#aaa;margin-bottom:36px;font-size:1rem;">${d.subtitle}</p>
    <div style="position:relative;padding-bottom:56.25%;border-radius:16px;overflow:hidden;box-shadow:0 24px 80px rgba(0,0,0,.6);border:2px solid ${d.accentColor}44;">
      <iframe src="${d.videoUrl}" style="position:absolute;inset:0;width:100%;height:100%;border:none;" allowfullscreen loading="lazy"></iframe>
    </div>
  </div>
</section>`

    case 'testimonials': return `
<section style="background:${d.bgColor};padding:80px 24px;">
  <div style="max-width:960px;margin:0 auto;">
    <h2 style="text-align:center;font-size:2.2rem;font-weight:800;margin-bottom:56px;color:#1a1a2e;">${d.title}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:28px;">
      ${d.items.map(t => `
      <div style="background:#fff;border-radius:20px;padding:32px;box-shadow:0 6px 30px rgba(0,0,0,.08);border-left:5px solid ${d.accentColor};">
        <div style="color:${d.accentColor};font-size:1.3rem;margin-bottom:14px;">${'★'.repeat(t.rating)}</div>
        <p style="color:#444;font-size:.95rem;line-height:1.7;margin-bottom:20px;font-style:italic;">"${t.text}"</p>
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:2.4rem;">${t.avatar}</span>
          <div><strong style="color:#1a1a2e;display:block;">${t.name}</strong><span style="color:#999;font-size:.85rem;">${t.role}</span></div>
        </div>
      </div>`).join('')}
    </div>
  </div>
</section>`

    case 'pricing': return `
<section style="background:linear-gradient(135deg,${d.bgColor},#302b63);padding:80px 24px;">
  <div style="max-width:1000px;margin:0 auto;text-align:center;">
    <h2 style="color:#fff;font-size:2.2rem;font-weight:800;margin-bottom:10px;">${d.title}</h2>
    <p style="color:#aaa;margin-bottom:56px;">${d.subtitle}</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:28px;">
      ${d.plans.map(plan => `
      <div style="background:${plan.popular ? `${d.accentColor}18` : 'rgba(255,255,255,.05)'};border:${plan.popular ? `2px solid ${d.accentColor}` : '1px solid rgba(255,255,255,.12)'};border-radius:24px;padding:36px;position:relative;text-align:center;">
        ${plan.popular ? `<div style="position:absolute;top:-16px;left:50%;transform:translateX(-50%);background:${d.accentColor};color:#fff;padding:5px 22px;border-radius:50px;font-size:12px;font-weight:700;">⭐ PLUS POPULAIRE</div>` : ''}
        <h3 style="color:#fff;font-size:1.4rem;font-weight:700;margin-bottom:8px;">${plan.name}</h3>
        <div style="color:${d.accentColor};font-size:3.5rem;font-weight:900;margin-bottom:4px;">${plan.price}€</div>
        <div style="color:#888;font-size:.85rem;margin-bottom:28px;">${plan.period}</div>
        <ul style="list-style:none;margin:0 0 28px;text-align:left;">
          ${plan.features.map(f => `<li style="color:#ccc;padding:8px 0;font-size:.9rem;border-bottom:1px solid rgba(255,255,255,.06);">✓ ${f}</li>`).join('')}
        </ul>
        <a href="#order" style="display:block;background:${plan.popular ? `linear-gradient(135deg,${d.accentColor},#e67e22)` : 'transparent'};border:${plan.popular ? 'none' : `1.5px solid ${d.accentColor}`};color:${plan.popular ? '#fff' : d.accentColor};padding:16px;border-radius:50px;font-weight:700;text-decoration:none;transition:transform .2s;"
          onmouseover="this.style.transform='scale(1.03)'" onmouseout="this.style.transform='none'">${plan.cta}</a>
      </div>`).join('')}
    </div>
  </div>
</section>`

    case 'countdown': return `
<section style="background:linear-gradient(135deg,${d.bgColor},#8b0000);padding:48px 24px;text-align:center;" id="countdown-section">
  <h2 style="color:#fff;font-size:1.5rem;font-weight:800;margin-bottom:8px;">${d.title}</h2>
  <p style="color:rgba(255,255,255,.8);margin-bottom:28px;font-size:.9rem;">${d.subtitle}</p>
  <div style="display:flex;justify-content:center;gap:16px;" id="countdown-display">
    <div style="text-align:center;"><div style="background:rgba(0,0,0,.4);border-radius:14px;padding:18px 28px;font-size:3rem;font-weight:900;color:#fff;min-width:90px;font-family:monospace;" id="cd-hours">00</div><div style="color:rgba(255,255,255,.6);font-size:11px;margin-top:6px;">Heures</div></div>
    <div style="text-align:center;align-self:flex-start;padding-top:24px;color:#fff;font-size:2rem;">:</div>
    <div style="text-align:center;"><div style="background:rgba(0,0,0,.4);border-radius:14px;padding:18px 28px;font-size:3rem;font-weight:900;color:#fff;min-width:90px;font-family:monospace;" id="cd-minutes">00</div><div style="color:rgba(255,255,255,.6);font-size:11px;margin-top:6px;">Minutes</div></div>
    <div style="text-align:center;align-self:flex-start;padding-top:24px;color:#fff;font-size:2rem;">:</div>
    <div style="text-align:center;"><div style="background:rgba(0,0,0,.4);border-radius:14px;padding:18px 28px;font-size:3rem;font-weight:900;color:#fff;min-width:90px;font-family:monospace;" id="cd-seconds">00</div><div style="color:rgba(255,255,255,.6);font-size:11px;margin-top:6px;">Secondes</div></div>
  </div>
  <script>
    (function(){
      var key='cd_end_${Math.random().toString(36).slice(2,7)}';
      var end=localStorage.getItem(key);
      if(!end){end=Date.now()+((${d.endHours||5}*3600+${d.endMinutes||47}*60)*1000);localStorage.setItem(key,end);}
      function tick(){
        var diff=parseInt(end)-Date.now();
        if(diff<=0){diff=0;}
        var h=Math.floor(diff/3600000);
        var m=Math.floor((diff%3600000)/60000);
        var s=Math.floor((diff%60000)/1000);
        document.getElementById('cd-hours').textContent=String(h).padStart(2,'0');
        document.getElementById('cd-minutes').textContent=String(m).padStart(2,'0');
        document.getElementById('cd-seconds').textContent=String(s).padStart(2,'0');
        if(diff>0)setTimeout(tick,1000);
      }
      tick();
    })();
  </script>
</section>`

    case 'optin': return `
<section style="background:${d.bgColor};padding:80px 24px;text-align:center;" id="optin">
  <div style="max-width:580px;margin:0 auto;">
    <div style="background:${d.accentColor}12;border:1.5px solid ${d.accentColor}44;border-radius:20px;padding:48px 40px;">
      <h2 style="color:#1a1a2e;font-size:1.9rem;font-weight:800;margin-bottom:10px;">${d.title}</h2>
      <p style="color:#555;margin-bottom:8px;">${d.subtitle}</p>
      <p style="color:${d.accentColor};font-weight:700;margin-bottom:32px;font-size:.9rem;">${d.lead}</p>
      <form id="optin-form" style="display:flex;flex-direction:column;gap:14px;" ${d.redirectUrl ? `data-redirect="${d.redirectUrl}"` : ''}>
        ${d.fields?.includes('firstName') ? `<input type="text" name="firstName" placeholder="Votre prénom..." required style="width:100%;padding:16px 20px;border:2px solid #e0e0e0;border-radius:10px;font-size:1rem;transition:border-color .2s;outline:none;" onfocus="this.style.borderColor='${d.accentColor}'" onblur="this.style.borderColor='#e0e0e0'"/>` : ''}
        <input type="email" name="email" placeholder="Votre meilleure adresse email..." required style="width:100%;padding:16px 20px;border:2px solid #e0e0e0;border-radius:10px;font-size:1rem;transition:border-color .2s;outline:none;" onfocus="this.style.borderColor='${d.accentColor}'" onblur="this.style.borderColor='#e0e0e0'"/>
        <button type="submit" style="width:100%;background:linear-gradient(135deg,${d.accentColor},#e67e22);color:#fff;padding:18px;border-radius:50px;font-size:1.05rem;font-weight:800;border:none;cursor:pointer;box-shadow:0 10px 30px ${d.accentColor}44;transition:transform .2s;"
          onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='none'">${d.btnText}</button>
      </form>
      <p style="color:#999;font-size:12px;margin-top:14px;">${d.privacy}</p>
    </div>
  </div>
  <script>
    document.getElementById('optin-form').addEventListener('submit',function(e){
      e.preventDefault();
      var redirect=this.dataset.redirect;
      if(redirect)window.location.href=redirect;
    });
  </script>
</section>`

    case 'guarantee': return `
<section style="background:${d.bgColor};padding:56px 24px;text-align:center;">
  <div style="max-width:700px;margin:0 auto;display:flex;align-items:center;gap:28px;background:#f0fff4;border:2px solid ${d.accentColor}44;border-radius:20px;padding:36px;flex-wrap:wrap;">
    <div style="font-size:5rem;flex-shrink:0;">🛡️</div>
    <div style="flex:1;text-align:left;">
      <h3 style="color:${d.accentColor};font-size:1.3rem;font-weight:800;margin-bottom:10px;">${d.title}</h3>
      <p style="color:#444;line-height:1.7;font-size:.95rem;">${d.text}</p>
    </div>
  </div>
</section>`

    case 'faq': return `
<section style="background:${d.bgColor};padding:80px 24px;">
  <div style="max-width:740px;margin:0 auto;">
    <h2 style="text-align:center;font-size:2.2rem;font-weight:800;margin-bottom:48px;color:#1a1a2e;">${d.title}</h2>
    ${d.items.map((item, i) => `
    <details style="margin-bottom:14px;background:#fff;border:1.5px solid #e8e8e8;border-radius:14px;overflow:hidden;cursor:pointer;">
      <summary style="padding:20px 24px;font-weight:700;color:#1a1a2e;font-size:1rem;border-left:5px solid ${d.accentColor};list-style:none;display:flex;justify-content:space-between;align-items:center;">
        ${item.q} <span style="font-size:1.2rem;transition:transform .3s;">›</span>
      </summary>
      <div style="padding:0 24px 20px;color:#666;font-size:.9rem;line-height:1.7;">${item.a}</div>
    </details>`).join('')}
  </div>
</section>`

    case 'cta': return `
<section style="background:linear-gradient(135deg,${d.bgColor},#302b63);padding:96px 24px;text-align:center;">
  <div style="max-width:720px;margin:0 auto;">
    <h2 style="color:#fff;font-size:2.6rem;font-weight:900;margin-bottom:14px;line-height:1.15;">${d.title}</h2>
    <p style="color:#aaa;font-size:1.1rem;margin-bottom:44px;">${d.subtitle}</p>
    <a href="${d.btnLink}" style="display:inline-block;background:linear-gradient(135deg,${d.accentColor},#e67e22);color:#fff;padding:22px 64px;border-radius:50px;font-size:1.15rem;font-weight:800;text-decoration:none;box-shadow:0 14px 50px ${d.accentColor}55;transition:transform .2s;"
      onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform='none'">${d.btnText}</a>
  </div>
</section>`

    case 'richtext': return `
<section style="background:${d.bgColor};padding:64px 24px;">
  <div style="max-width:${d.maxWidth || 800}px;margin:0 auto;color:${d.textColor || '#1a1a2e'};line-height:1.8;font-size:1rem;">
    ${d.content}
  </div>
</section>`

    case 'divider': return `
<div style="background:${d.bgColor};padding:24px 0;">
  <div style="height:3px;background:linear-gradient(90deg,transparent,${d.accentColor},transparent);max-width:400px;margin:0 auto;border-radius:3px;"></div>
</div>`

    default: return `<!-- Unknown block: ${block.type} -->`
  }
}

export const exportFunnelHTML = (funnel, stepId) => {
  const step = funnel.steps.find(s => s.id === stepId)
  const page = funnel.pages[stepId]
  if (!step || !page) return ''

  const blocksHTML = page.blocks.map(blockToHTML).join('\n')
  const pageTitle = `${funnel.name} — ${step.name}`

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle}</title>
  <meta name="description" content="${funnel.name}">
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800;900&family=Open+Sans:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Open Sans', system-ui, sans-serif; overflow-x: hidden; }
    h1, h2, h3, h4 { font-family: 'Montserrat', sans-serif; }
    img { max-width: 100%; display: block; }
    details summary::-webkit-details-marker { display: none; }
    details[open] summary span { transform: rotate(90deg) !important; }
    @media (max-width: 640px) {
      section { padding-left: 16px !important; padding-right: 16px !important; }
      h1 { font-size: 2rem !important; }
      h2 { font-size: 1.6rem !important; }
    }
  </style>
  <!-- Facebook Pixel (remplacez VOTRE_PIXEL_ID) -->
  <!-- <script>
    !function(f,b,e,v,n,t,s){...}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init','VOTRE_PIXEL_ID');fbq('track','PageView');
  </script> -->
  <!-- Google Analytics (remplacez G-XXXXXXXXXX) -->
  <!-- <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-XXXXXXXXXX');</script> -->
</head>
<body>
${blocksHTML}

<!-- Généré par AI-Tunnel-vente ⚡ — https://github.com/votre-compte/AI-Tunnel-vente -->
<script>
  // Smooth scroll pour les ancres
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'))
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }) }
    })
  })
</script>
</body>
</html>`
}

export const exportAllSteps = (funnel) => {
  return funnel.steps.map(step => ({
    filename: `${step.id}.html`,
    stepName: step.name,
    html: exportFunnelHTML(funnel, step.id),
  }))
}
