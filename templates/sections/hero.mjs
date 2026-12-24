import { html } from '../html.mjs';
import { icon } from '../icons.mjs';
import { socialLinks } from '../partials.mjs';

/* Decorative, always left-to-right, never translated. */
const codePanel = html`<div class="hero-panel" aria-hidden="true">
          <div class="hero-panel-bar">
            <span class="hero-panel-dot"></span>
            <span class="hero-panel-dot"></span>
            <span class="hero-panel-dot"></span>
            <span class="hero-panel-title">EngineerProfile.cs</span>
          </div>
<pre class="hero-code"><code><span class="tok-com">// Amman, Jordan · UTC+3</span>
<span class="tok-key">public sealed record</span> <span class="tok-cls">Developer</span>
{
    <span class="tok-key">public string</span> Name  =&gt; <span class="tok-str">"Laith Al-Shamasneh"</span>;
    <span class="tok-key">public string</span> Role  =&gt; <span class="tok-str">"Software Developer"</span>;
    <span class="tok-key">public string</span> Focus =&gt; <span class="tok-str">"ASP.NET Core · Web API"</span>;

    <span class="tok-key">public string</span>[] Stack =&gt; [
        <span class="tok-str">"C#"</span>,         <span class="tok-str">"ASP.NET Core"</span>,
        <span class="tok-str">"SQL Server"</span>, <span class="tok-str">"Dapper"</span>
    ];

    <span class="tok-com">// migrating legacy ASP/ADO.NET → .NET Core</span>
    <span class="tok-key">public string</span> Architecture =&gt; <span class="tok-str">"Onion"</span>;

    <span class="tok-key">public bool</span> OpenToWork =&gt; <span class="tok-key">true</span>;
}</code></pre>
        </div>`;

export const hero = ({ site, t }) => html`<section class="hero" id="top">
    <div class="hero-backdrop" aria-hidden="true">
      <span class="hero-glow hero-glow-1"></span>
      <span class="hero-glow hero-glow-2"></span>
    </div>

    <div class="container">
      <div class="hero-grid">
        <div>
          <p class="hero-availability">
            <span class="status-dot" aria-hidden="true"></span>
            <span>${t('hero.availability')}</span>
          </p>

          <h1 class="hero-title">
            <span>${t('hero.titleLead')}</span>
            <span class="accent">${t('hero.titleAccent')}</span>
          </h1>

          <p class="hero-lede">${t('hero.lede')}</p>

          <div class="cluster hero-actions">
            <a class="btn btn-primary" href="#work">${icon('folder')}<span>${t('hero.ctaWork')}</span></a>
            <a class="btn btn-secondary" href="${site.resume}" download>${icon('download')}<span>${t('hero.ctaResume')}</span></a>
          </div>

          ${socialLinks(site, 'cluster-2 cluster hero-social')}
        </div>

        ${codePanel}
      </div>

      <a class="scroll-cue" href="#about" aria-label="${t('a11y.scrollDown')}">${icon('chevron-down')}</a>
    </div>
  </section>`;
