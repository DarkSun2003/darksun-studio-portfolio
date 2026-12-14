import {
  PROFILE,
  NEWS_SEGMENTS,
  NEWS_TICKER_ITEMS,
  CERTIFICATES,
  SKILL_GROUPS,
  EXPERIENCE,
  submitContactMessage,
} from '../data/portfolioData.js?v=43';
import { LANDMARKS } from '../scene/windowWorld.js?v=37';
import { GUIDE_TOUR_STEPS } from '../scene/guideDog.js?v=37';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  try {
    const parsed = new URL(s, window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export class StudioUIController {
  constructor({ experience, initialProjects }) {
    this.experience = experience;
    this.projects = initialProjects;
    this.certificates = CERTIFICATES;
    this.skillGroups = SKILL_GROUPS;
    this.experienceList = EXPERIENCE;
    this.activeNewsIdx = 0;
    this.projectFilter = 'all';
    this.projectQuery = '';
    this.skillFilter = 'all';
    this.currentOpenStation = 'overview';

    this.panel = document.getElementById('station-panel');
    this.panelKicker = document.getElementById('panel-kicker');
    this.panelTitle = document.getElementById('panel-title');
    this.panelBody = document.getElementById('panel-body');

    this.modal = document.getElementById('project-modal');
    this.modalContent = document.getElementById('project-modal-content');

    this.toast = document.getElementById('character-toast');
    this.toastText = document.getElementById('char-toast-text');
    this.toastTimer = null;

    this.tourPrompt = document.getElementById('tour-prompt');
    this.dogBubble = document.getElementById('dog-bubble');
    this.dogStepTag = document.getElementById('dog-bubble-step');
    this.dogTitle = document.getElementById('dog-bubble-title');
    this.dogText = document.getElementById('dog-bubble-text');
    this.dogGoBtn = document.getElementById('btn-dog-go');
    this.dogNextBtn = document.getElementById('btn-dog-next');
    this.tourNextBar = document.getElementById('tour-next-bar');
    this.tourNextLabel = document.getElementById('tour-next-label');
    this.tourBarNextBtn = document.getElementById('btn-tour-bar-next');
    this.tourToggleBtn = document.getElementById('btn-tour-toggle');

    this._bindGlobalControls();
    this._bindWindowWorldControls();
    this._bindGuideTourControls();
  }

  _bindGuideTourControls() {
    const startBtn = document.getElementById('btn-start-tour');
    const dismissBtn = document.getElementById('btn-dismiss-tour');
    const endBtn = document.getElementById('btn-end-tour');
    const barEndBtn = document.getElementById('btn-tour-bar-end');

    if (startBtn) startBtn.addEventListener('click', () => this.startTour(0));
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        this.hideTourPrompt();
        this.showToast('Click any object in the room, or click Guide Dog anytime for a tour.');
      });
    }
    if (endBtn) endBtn.addEventListener('click', () => this.endTour());
    if (barEndBtn) barEndBtn.addEventListener('click', () => this.endTour());

    if (this.dogGoBtn) {
      this.dogGoBtn.addEventListener('click', () => {
        const idx = this.experience.getGuideTourIndex();
        const step = GUIDE_TOUR_STEPS[idx];
        if (!step) return;
        this.dogBubble.classList.add('hidden');
        this.experience.focusStation(step.station);
      });
    }

    const handleNext = () => this.nextTourStep();
    if (this.dogNextBtn) this.dogNextBtn.addEventListener('click', handleNext);
    if (this.tourBarNextBtn) this.tourBarNextBtn.addEventListener('click', handleNext);

    if (this.tourToggleBtn) {
      this.tourToggleBtn.addEventListener('click', () => {
        if (this.experience.isGuideTourActive()) {
          this.endTour();
        } else {
          this.startTour(0);
        }
      });
    }
  }

  showTourPrompt() {
    if (this.tourPrompt && !this.experience.isGuideTourActive()) {
      this.toast.classList.add('hidden');
      this.tourPrompt.classList.remove('hidden');
    }
  }

  hideTourPrompt() {
    if (this.tourPrompt) this.tourPrompt.classList.add('hidden');
  }

  handleDogClick() {
    this.hideTourPrompt();
    if (this.experience.isGuideTourActive()) {
      this.nextTourStep();
    } else {
      this.startTour(0);
    }
  }

  startTour(stepIdx = 0) {
    this.hideTourPrompt();
    this.panel.classList.add('hidden');
    this.dogBubble.classList.add('hidden');
    this.tourNextBar.classList.add('hidden');
    this.experience.startGuideTourStep(stepIdx);
    if (this.tourToggleBtn) this.tourToggleBtn.textContent = 'END TOUR';
    this.showToast(`Follow Guide Dog to stop ${stepIdx + 1} of ${GUIDE_TOUR_STEPS.length}...`);
  }

  onTourDogArrived(stepIdx) {
    const step = GUIDE_TOUR_STEPS[stepIdx];
    if (!step || !this.experience.isGuideTourActive()) return;
    this.toast.classList.add('hidden');

    const total = GUIDE_TOUR_STEPS.length;
    const isLast = stepIdx >= total - 1;
    this.dogStepTag.textContent = `GUIDE DOG ${stepIdx + 1}/${total}`;
    this.dogTitle.textContent = step.title;
    this.dogText.textContent = step.text;
    this.dogNextBtn.textContent = isLast ? 'Finish Tour' : 'Next Stop';
    this.dogBubble.classList.remove('hidden');
  }

  nextTourStep() {
    const cur = this.experience.getGuideTourIndex();
    if (cur + 1 >= GUIDE_TOUR_STEPS.length) {
      this.endTour(true);
    } else {
      this.startTour(cur + 1);
    }
  }

  endTour(completed = false) {
    this.hideTourPrompt();
    this.dogBubble.classList.add('hidden');
    this.tourNextBar.classList.add('hidden');
    this.experience.endGuideTour();
    if (this.tourToggleBtn) this.tourToggleBtn.textContent = 'GUIDE';
    if (completed) {
      this.experience.focusStation('overview');
      this.showToast('Tour complete! Click any object or Guide Dog anytime.');
    } else {
      this.showToast('Tour ended. Explore freely or click Guide Dog anytime.');
    }
  }

  _bindWindowWorldControls() {
    const btn = document.getElementById('btn-world-menu');
    const pop = document.getElementById('world-popover');
    const label = document.getElementById('world-pill-label');
    const sub = document.getElementById('world-pop-sub');
    const timeWrap = document.getElementById('world-time-btns');
    const weatherWrap = document.getElementById('world-weather-btns');
    const citySelect = document.getElementById('world-city-select');
    const cityForm = document.getElementById('world-city-form');
    const cityInput = document.getElementById('world-city-input');
    if (!btn || !pop || !timeWrap || !weatherWrap || !citySelect) return;

    const times = [
      { id: 'auto', label: 'Auto' },
      { id: 'morning', label: 'Morning' },
      { id: 'afternoon', label: 'Afternoon' },
      { id: 'evening', label: 'Evening' },
      { id: 'night', label: 'Night' },
    ];
    timeWrap.innerHTML = times
      .map((t) => `<button class="world-time-btn" data-tmode="${t.id}">${t.label}</button>`)
      .join('');

    const weathers = [
      { id: 'auto', label: 'Auto' },
      { id: 'clear', label: 'Clear' },
      { id: 'cloudy', label: 'Cloudy' },
      { id: 'rain', label: 'Rain' },
      { id: 'storm', label: 'Storm' },
      { id: 'snow', label: 'Snow' },
    ];
    weatherWrap.innerHTML = weathers
      .map((w) => `<button class="world-time-btn" data-wmode="${w.id}">${w.label}</button>`)
      .join('');

    citySelect.innerHTML = Object.values(LANDMARKS)
      .map((lm) => `<option value="${lm.id}">${escapeHtml(lm.city)}, ${escapeHtml(lm.country)} (${escapeHtml(lm.landmark)})</option>`)
      .join('');

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      pop.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!pop.contains(e.target) && e.target !== btn) pop.classList.add('hidden');
    });

    timeWrap.querySelectorAll('[data-tmode]').forEach((tb) => {
      tb.addEventListener('click', () => {
        this.experience.setWindowTimeMode(tb.dataset.tmode);
      });
    });

    weatherWrap.querySelectorAll('[data-wmode]').forEach((wb) => {
      wb.addEventListener('click', () => {
        this.experience.setWindowWeatherMode(wb.dataset.wmode);
      });
    });

    citySelect.addEventListener('change', (e) => {
      this.experience.setWindowLandmark(e.target.value);
    });

    if (cityForm && cityInput) {
      cityForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const q = cityInput.value.trim();
        if (!q) return;
        const ok = await this.experience.searchWindowCity(q);
        if (ok) {
          cityInput.value = '';
          this.showToast(`Window updated to ${q}.`);
        } else {
          this.showToast(`Couldn't find "${q}". Try a major city or country.`);
        }
      });
    }

    this.experience.setWorldChangeListener((ws) => {
      const tempPart = ws.temperatureC != null ? ` ${ws.temperatureC}°C` : '';
      const fullTxt = `${ws.city.toUpperCase()} / ${ws.timeLabel.toUpperCase()} / ${ws.weatherLabel.toUpperCase()}${tempPart}`;
      const shortTxt = `${ws.city.toUpperCase()}${tempPart || ` / ${ws.weatherLabel.toUpperCase()}`}`;
      label.innerHTML = `<span class="world-full">${escapeHtml(fullTxt)}</span><span class="world-short">${escapeHtml(shortTxt)}</span>`;
      sub.textContent = `${ws.landmarkName} (${ws.weatherIcon} ${ws.weatherLabel}${tempPart})`;
      if (LANDMARKS[ws.landmarkId]) citySelect.value = ws.landmarkId;
      timeWrap.querySelectorAll('[data-tmode]').forEach((tb) => {
        tb.classList.toggle('active', tb.dataset.tmode === ws.timeMode);
      });
      weatherWrap.querySelectorAll('[data-wmode]').forEach((wb) => {
        wb.classList.toggle('active', wb.dataset.wmode === ws.weatherMode);
      });
    });
  }

  setLiveData({ projects, certificates, skillGroups, experience, githubLive, feedLive, djangoLive }) {
    if (projects) this.projects = projects;
    if (certificates) this.certificates = certificates;
    if (skillGroups) this.skillGroups = skillGroups;
    if (experience) this.experienceList = experience;
    this.djangoLive = Boolean(djangoLive);

    const syncLabel = document.getElementById('sync-label');
    if (syncLabel) {
      syncLabel.textContent = `${this.projects.length} PROJECTS`;
    }
    this.renderHeaderLinks();
    if (this.currentOpenStation === 'desk') this.renderDeskProjects();
    else if (this.currentOpenStation === 'cabinet') this.renderTrophyCabinet();
    else if (this.currentOpenStation === 'rack') this.renderSkillRack();
    else if (this.currentOpenStation === 'contact') this.renderContact();
  }

  renderHeaderLinks() {
    const wrap = document.getElementById('header-social-links');
    if (!wrap) return;
    const links = (PROFILE.socialLinks || []).filter((l) => safeUrl(l.url)).slice(0, 3);
    wrap.innerHTML = links
      .map(
        (l) =>
          `<a href="${escapeHtml(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer" class="icon-pill">${escapeHtml(l.label.toUpperCase())} ↗</a>`
      )
      .join('');
  }

  hideForTransit(stationKey, travelMessage) {
    this.currentOpenStation = 'transit';
    this.hideTourPrompt();
    this.panel.classList.add('hidden');
    if (this.dogBubble) this.dogBubble.classList.add('hidden');
    if (travelMessage) this.showToast(travelMessage);
  }

  showToast(message) {
    this.toastText.textContent = message;
    this.toast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toast.classList.add('hidden');
    }, 4500);
  }

  openStation(stationKey) {
    this.currentOpenStation = stationKey;

    if (stationKey === 'overview') {
      this.panel.classList.add('hidden');
      if (this.experience.isGuideTourActive()) {
        this.tourNextBar.classList.add('hidden');
        this.onTourDogArrived(this.experience.getGuideTourIndex());
      } else {
        this.showToast('Click any object or pin in the room to explore.');
      }
      return;
    }

    this.panel.classList.remove('hidden');

    if (this.experience.isGuideTourActive()) {
      const idx = this.experience.getGuideTourIndex();
      const total = GUIDE_TOUR_STEPS.length;
      this.dogBubble.classList.add('hidden');
      this.tourNextLabel.textContent = `Tour ${idx + 1}/${total}`;
      this.tourBarNextBtn.textContent = idx + 1 >= total ? 'Finish Tour' : 'Next Stop';
      this.tourNextBar.classList.remove('hidden');
    }

    if (stationKey === 'tv') this.renderTvNews();
    else if (stationKey === 'desk') this.renderDeskProjects();
    else if (stationKey === 'cabinet') this.renderTrophyCabinet();
    else if (stationKey === 'rack') this.renderSkillRack();
    else if (stationKey === 'contact') this.renderContact();
  }

  renderTvNews() {
    const seg = NEWS_SEGMENTS[this.activeNewsIdx];
    const tickerStr = NEWS_TICKER_ITEMS.join('   |   ');

    this.panelKicker.textContent = '01 / TV';
    this.panelTitle.textContent = 'DARKSUN NEWS';

    this.panelBody.innerHTML = `
      <div class="channel-bar">
        ${NEWS_SEGMENTS.map(
          (s, i) => `
          <button class="chip-btn ${i === this.activeNewsIdx ? 'active' : ''}" data-news-idx="${i}">
            ${escapeHtml(s.channel)}
          </button>`
        ).join('')}
      </div>

      <div class="news-studio-box">
        <div class="news-top-strip">
          <span class="live-badge">LIVE</span>
          <span>DARKSUN NEWS / ${escapeHtml(seg.timestamp)}</span>
        </div>
        <div class="news-stage" style="display:flex; align-items:center; gap:14px;">
          <img src="./assets/oludare-portrait.jpg" alt="Ogunnowo Oludare" class="news-portrait" />
          <div>
            <h3 class="news-headline">${escapeHtml(seg.headline)}</h3>
            <p class="news-subhead">${escapeHtml(seg.subhead)}</p>
          </div>
        </div>
        <div class="news-ticker">
          <div class="news-ticker-track">${escapeHtml(tickerStr)} &nbsp;&nbsp;|&nbsp;&nbsp; ${escapeHtml(tickerStr)}</div>
        </div>
      </div>

      <p class="story-text">${escapeHtml(seg.story)}</p>
      <ul class="bullet-list">
        ${seg.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
      </ul>
      <div class="quote-box">${escapeHtml(seg.quote)}</div>
    `;

    this.panelBody.querySelectorAll('[data-news-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeNewsIdx = Number(btn.dataset.newsIdx);
        this.experience.setTvSegment(this.activeNewsIdx);
        this.renderTvNews();
      });
    });
  }

  renderDeskProjects() {
    this.panelKicker.textContent = '02 / WORKSTATION';
    this.panelTitle.textContent = `Projects (${this.projects.length})`;

    const filtered = this.projects.filter((p) => {
      const matchCat =
        this.projectFilter === 'all' ||
        (this.projectFilter === 'featured' && p.featured) ||
        (this.projectFilter === 'private' && p.visibility === 'private') ||
        p.category === this.projectFilter;
      const q = this.projectQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q));
      return matchCat && matchQ;
    });

    const filters = [
      { id: 'all', label: `All (${this.projects.length})` },
      { id: 'featured', label: 'Featured' },
      { id: 'fullstack', label: 'Full-Stack' },
      { id: 'backend', label: 'Backend' },
      { id: 'frontend', label: 'Frontend' },
      { id: 'private', label: 'Private' },
    ];

    this.panelBody.innerHTML = `
      <div class="projects-toolbar">
        <input id="proj-search" class="search-input" type="search" placeholder="Search Django, React, HLS, Albion, Jane-Web..." value="${escapeHtml(this.projectQuery)}" />
        <div class="channel-bar" style="margin-bottom:0;">
          ${filters
            .map(
              (f) => `
            <button class="chip-btn ${this.projectFilter === f.id ? 'active' : ''}" data-filter="${f.id}">
              ${f.label}
            </button>`
            )
            .join('')}
        </div>
      </div>

      <div class="projects-grid">
        ${
          filtered.length === 0
            ? `<p class="story-text">No projects match that filter yet.</p>`
            : filtered
                .map(
                  (p) => `
          <article class="proj-card" data-proj-id="${escapeHtml(p.id)}">
            <div class="proj-top">
              <span class="proj-name">${escapeHtml(p.name)}</span>
              <div class="badge-row">
                ${p.liveUrl ? `<span class="mini-badge live">LIVE</span>` : ''}
                <span class="mini-badge ${p.visibility === 'private' ? 'private' : ''}">${escapeHtml(p.visibility)}</span>
              </div>
            </div>
            <p class="proj-tagline">${escapeHtml(p.tagline)}</p>
            <div class="tag-list">
              ${p.stack.slice(0, 5).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
            </div>
          </article>`
                )
                .join('')
        }
      </div>
    `;

    const searchEl = this.panelBody.querySelector('#proj-search');
    searchEl.addEventListener('input', (e) => {
      this.projectQuery = e.target.value;
      this.renderDeskProjects();
      const refocused = this.panelBody.querySelector('#proj-search');
      if (refocused) {
        refocused.focus();
        refocused.setSelectionRange(refocused.value.length, refocused.value.length);
      }
    });

    this.panelBody.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.projectFilter = btn.dataset.filter;
        this.renderDeskProjects();
      });
    });

    this.panelBody.querySelectorAll('[data-proj-id]').forEach((card) => {
      card.addEventListener('click', () => {
        const proj = this.projects.find((x) => x.id === card.dataset.projId);
        if (proj) this.openProjectModal(proj);
      });
    });
  }

  openProjectModal(p) {
    this.modalContent.innerHTML = `
      <span class="panel-kicker">${escapeHtml(p.visibility.toUpperCase())} / ${escapeHtml(p.year)} / ${escapeHtml(p.category.toUpperCase())}</span>
      <h2 class="panel-title" style="font-size:24px; margin-top:6px;">${escapeHtml(p.name)}</h2>
      <p class="news-subhead" style="margin-bottom:14px;">${escapeHtml(p.tagline)}</p>
      <p class="story-text">${escapeHtml(p.description)}</p>

      <h4 style="font-family:var(--font-mono); font-size:11px; color:var(--gold); letter-spacing:0.08em; margin:16px 0 8px;">KEY HIGHLIGHTS</h4>
      <ul class="bullet-list">
        ${(p.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
      </ul>

      <h4 style="font-family:var(--font-mono); font-size:11px; color:var(--gold); letter-spacing:0.08em; margin:16px 0 8px;">TECH STACK</h4>
      <div class="tag-list" style="margin-bottom:20px;">
        ${p.stack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
      </div>

      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        ${
          safeUrl(p.liveUrl)
            ? `<a class="action-btn" href="${escapeHtml(safeUrl(p.liveUrl))}" target="_blank" rel="noopener noreferrer">Launch Live App ↗</a>`
            : ''
        }
        ${
          safeUrl(p.repoUrl)
            ? `<a class="action-btn secondary" href="${escapeHtml(safeUrl(p.repoUrl))}" target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>`
            : `<span class="mini-badge private" style="padding:9px 12px;">Private Repo</span>`
        }
      </div>
    `;
    this.modal.classList.remove('hidden');
  }

  renderTrophyCabinet() {
    this.panelKicker.textContent = '03 / CREDENTIALS';
    this.panelTitle.textContent = 'Experience, Certificates & Education';

    this.panelBody.innerHTML = `
      <h4 style="font-family:var(--font-mono); font-size:11px; color:var(--gold); letter-spacing:0.08em; margin:4px 0 8px;">EXPERIENCE</h4>
      ${this.experienceList
        .map(
          (exp) => `
        <div class="cert-card" style="border-color: rgba(125, 211, 252, 0.35); background: linear-gradient(135deg, rgba(125, 211, 252, 0.08), rgba(255,255,255,0.03));">
          <div class="cert-tier" style="color:var(--cyan);">${escapeHtml(exp.type)} / ${escapeHtml(exp.period)}</div>
          <h3 class="cert-title">${escapeHtml(exp.role)}</h3>
          <div class="cert-issuer">${escapeHtml(exp.company)}, ${escapeHtml(exp.location)}</div>
          <p class="story-text" style="margin-bottom:8px;">${escapeHtml(exp.summary)}</p>
          ${
            exp.highlights && exp.highlights.length
              ? `<ul class="bullet-list" style="margin-bottom:0;">${exp.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
              : ''
          }
        </div>`
        )
        .join('')}

      <h4 style="font-family:var(--font-mono); font-size:11px; color:var(--gold); letter-spacing:0.08em; margin:16px 0 8px;">VERIFIED CERTIFICATES &amp; EDUCATION</h4>
      ${this.certificates
        .map(
          (c) => `
        <div class="cert-card">
          <div class="cert-tier">${escapeHtml(c.tier)} / ${escapeHtml(c.date)}</div>
          <h3 class="cert-title">${escapeHtml(c.title)}</h3>
          <div class="cert-issuer">Issued by ${escapeHtml(c.issuer)}${c.credentialId ? ` (ID: ${escapeHtml(c.credentialId)})` : ''}</div>
          <p class="story-text" style="margin-bottom:10px;">${escapeHtml(c.summary)}</p>
          <div class="tag-list" style="margin-bottom:10px;">
            ${c.skills.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join('')}
          </div>
          ${
            safeUrl(c.credentialUrl)
              ? `<a class="contact-text-link" style="display:inline-block; margin-top:4px; color:var(--gold);" href="${escapeHtml(safeUrl(c.credentialUrl))}" target="_blank" rel="noopener noreferrer">Verify Credential ↗</a>`
              : ''
          }
        </div>`
        )
        .join('')}
    `;
  }

  renderSkillRack() {
    this.panelKicker.textContent = '04 / TECH STACK';
    const totalSkills = this.skillGroups.reduce((sum, g) => sum + g.items.length, 0);
    this.panelTitle.textContent = `Skills (${totalSkills})`;

    const filterTabs = [
      { id: 'all', label: `All (${totalSkills})` },
      { id: 'languages', label: 'Languages' },
      { id: 'frameworks', label: 'Frameworks' },
      { id: 'databases', label: 'Databases' },
      { id: 'security', label: 'Backend & Security' },
      { id: 'devops', label: 'Cloud & Tools' },
    ];

    const visibleGroups =
      this.skillFilter === 'all'
        ? this.skillGroups
        : this.skillGroups.filter((g) => g.id === this.skillFilter);

    this.panelBody.innerHTML = `
      <p class="story-text" style="margin-bottom:12px;">
        Click any skill to filter matching projects at the desk.
      </p>

      <div class="channel-bar">
        ${filterTabs
          .map(
            (f) => `
          <button class="chip-btn ${this.skillFilter === f.id ? 'active' : ''}" data-skill-filter="${f.id}">
            ${f.label}
          </button>`
          )
          .join('')}
      </div>

      ${visibleGroups
        .map(
          (g) => `
        <div class="skill-group">
          <div class="skill-head">
            <h3>${escapeHtml(g.title)}</h3>
            <span class="mini-badge private">${escapeHtml(g.badge)}</span>
          </div>
          <div class="skill-meter-list">
            ${g.items
              .map(
                (item) => `
              <button class="skill-row-btn" data-jump-skill="${escapeHtml(item.searchKey)}" title="View projects using ${escapeHtml(item.name)}">
                <div class="skill-row-top">
                  <span class="skill-row-name">${escapeHtml(item.name)}</span>
                  <span class="skill-row-meta">${escapeHtml(item.tag)} (${Math.min(100, Math.max(0, Number(item.level) || 0))}%)</span>
                </div>
                <div class="skill-bar-track">
                  <div class="skill-bar-fill" style="width:${Math.min(100, Math.max(0, Number(item.level) || 0))}%;"></div>
                </div>
                <div class="skill-row-note">${escapeHtml(item.note)}</div>
              </button>`
              )
              .join('')}
          </div>
        </div>`
        )
        .join('')}
    `;

    this.panelBody.querySelectorAll('[data-skill-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.skillFilter = btn.dataset.skillFilter;
        this.renderSkillRack();
      });
    });

    this.panelBody.querySelectorAll('[data-jump-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.projectFilter = 'all';
        this.projectQuery = btn.dataset.jumpSkill;
        this.experience.focusStation('desk');
      });
    });
  }

  renderContact() {
    this.panelKicker.textContent = '05 / CONTACT';
    this.panelTitle.textContent = 'Get In Touch';

    this.panelBody.innerHTML = `
      <div class="contact-card">
        <div style="display:flex; align-items:center; gap:14px; margin-bottom:10px;">
          <img src="./assets/oludare-portrait.jpg" alt="Ogunnowo Oludare" class="news-portrait" style="width:54px; height:54px;" />
          <div>
            <div class="cert-tier">AVAILABLE FOR WORK</div>
            <h3 class="cert-title" style="margin-top:4px;">${escapeHtml(PROFILE.name)} (${escapeHtml(PROFILE.handle)})</h3>
          </div>
        </div>
        <p class="story-text" style="margin-top:6px;">${escapeHtml(PROFILE.availability)}. Based in ${escapeHtml(PROFILE.location)}.</p>
        <div class="contact-actions-row">
          ${PROFILE.email ? `<button id="btn-copy-email" class="action-btn">Copy Email</button>` : ''}
          <div class="contact-links-inline">
            ${(PROFILE.socialLinks || [])
              .filter((link) => safeUrl(link.url))
              .map(
                (link) =>
                  `<a class="contact-text-link" href="${escapeHtml(safeUrl(link.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)} ↗</a>`
              )
              .join('<span class="contact-link-sep">/</span>')}
          </div>
        </div>
        ${
          PROFILE.email
            ? `<div style="margin-top:10px; font-family:var(--font-mono); font-size:12px; color:var(--gold);">${escapeHtml(PROFILE.email)}</div>`
            : ''
        }
      </div>

      <form id="contact-form" class="contact-card">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">
          <div class="cert-tier">SEND A MESSAGE</div>
          <span class="mini-badge ${this.djangoLive ? 'live' : ''}">${this.djangoLive ? 'ONLINE' : 'EMAIL'}</span>
        </div>
        <input id="cf-name" class="form-field" type="text" placeholder="Name or company" required />
        <input id="cf-email" class="form-field" type="email" placeholder="Email address" required />
        <input id="cf-subject" class="form-field" type="text" placeholder="Subject" required />
        <textarea id="cf-msg" class="form-field" rows="4" placeholder="Write your message..." required></textarea>
        <input id="cf-website" type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute; left:-9999px; opacity:0; height:0; width:0;" aria-hidden="true" />
        ${PROFILE.turnstileSiteKey ? `<div id="cf-turnstile-wrap" style="margin:6px 0 10px; min-height:65px;"></div>` : ''}
        <button id="cf-submit" type="submit" class="action-btn" style="width:100%;">
          Send Message
        </button>
        <div id="cf-status" style="margin-top:10px; font-size:12px; font-family:var(--font-mono); display:none;"></div>
      </form>
    `;

    const copyBtn = this.panelBody.querySelector('#btn-copy-email');
    if (copyBtn) {
      copyBtn.addEventListener('click', async (e) => {
        try {
          await navigator.clipboard.writeText(PROFILE.email);
          e.target.textContent = 'Copied';
          setTimeout(() => (e.target.textContent = 'Copy Email'), 2000);
        } catch {
          e.target.textContent = PROFILE.email;
        }
      });
    }

    const form = this.panelBody.querySelector('#contact-form');
    const submitBtn = this.panelBody.querySelector('#cf-submit');
    const statusBox = this.panelBody.querySelector('#cf-status');
    const formLoadedAt = Date.now();
    let turnstileToken = '';
    let turnstileWidgetId = null;

    if (PROFILE.turnstileSiteKey) {
      this._mountTurnstile(
        this.panelBody.querySelector('#cf-turnstile-wrap'),
        PROFILE.turnstileSiteKey,
        (token) => {
          turnstileToken = token || '';
        },
        (widgetId) => {
          turnstileWidgetId = widgetId;
        }
      );
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('cf-name').value.trim();
      const email = document.getElementById('cf-email').value.trim();
      const subject = document.getElementById('cf-subject').value.trim();
      const message = document.getElementById('cf-msg').value.trim();
      const website = document.getElementById('cf-website').value.trim();

      if (PROFILE.turnstileSiteKey && !turnstileToken) {
        statusBox.style.display = 'block';
        statusBox.style.color = '#e8b974';
        statusBox.textContent = 'Please wait for the security check above to complete.';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      statusBox.style.display = 'none';
      const wakeTimer = setTimeout(() => {
        if (submitBtn.disabled) {
          submitBtn.textContent = 'Waking server...';
          statusBox.style.display = 'block';
          statusBox.style.color = '#e8b974';
          statusBox.textContent = 'Server is waking up, please hold on a few seconds...';
        }
      }, 3500);

      const res = await submitContactMessage({
        name,
        email,
        subject,
        message,
        website,
        formLoadedAt,
        turnstileToken,
      });
      clearTimeout(wakeTimer);

      if (window.turnstile && turnstileWidgetId !== null) {
        try {
          window.turnstile.reset(turnstileWidgetId);
        } catch {}
        turnstileToken = '';
      }

      if (res.ok) {
        statusBox.style.display = 'block';
        statusBox.style.color = '#6ee7b7';
        statusBox.textContent = res.message;
        submitBtn.textContent = 'Sent';
        this.showToast('Message sent.');
        form.reset();
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Message';
        }, 2500);
        return;
      }

      if (res.offline) {
        statusBox.style.display = 'block';
        statusBox.style.color = '#fda4af';
        statusBox.textContent = PROFILE.email
          ? `Server took too long to respond. Please retry in a few seconds or email ${PROFILE.email} directly.`
          : 'Server took too long to respond. Please retry in a few seconds.';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Try Again';
      } else {
        statusBox.style.display = 'block';
        statusBox.style.color = '#fda4af';
        statusBox.textContent = res.error;
        submitBtn.disabled = false;
        submitBtn.textContent = 'Try Again';
      }
    });
  }

  _mountTurnstile(container, siteKey, onToken, onReady) {
    if (!container || !siteKey) return;
    const renderWidget = () => {
      if (!window.turnstile || !container.isConnected) return;
      container.innerHTML = '';
      const id = window.turnstile.render(container, {
        sitekey: siteKey,
        theme: 'dark',
        size: 'flexible',
        callback: (tok) => onToken(tok),
        'expired-callback': () => onToken(''),
        'error-callback': () => onToken(''),
      });
      onReady(id);
    };
    if (window.turnstile) {
      renderWidget();
      return;
    }
    let script = document.getElementById('cf-turnstile-script');
    if (!script) {
      script = document.createElement('script');
      script.id = 'cf-turnstile-script';
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', renderWidget, { once: true });
  }

  _bindGlobalControls() {
    document.getElementById('btn-close-panel').addEventListener('click', () => {
      this.experience.focusStation('overview');
    });

    document.getElementById('btn-home').addEventListener('click', () => {
      this.experience.focusStation('overview');
    });

    document.getElementById('btn-close-modal').addEventListener('click', () => {
      this.modal.classList.add('hidden');
    });
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.modal.classList.add('hidden');
    });

    const togglePinsBtn = document.getElementById('btn-toggle-pins');
    togglePinsBtn.addEventListener('click', () => {
      const on = this.experience.togglePins();
      togglePinsBtn.textContent = on ? 'PINS: ON' : 'PINS: OFF';
    });

    // Keyboard shortcuts: 0-5 for stations, Esc to return, H to toggle pins
    const keyMap = { '0': 'overview', '1': 'tv', '2': 'desk', '3': 'cabinet', '4': 'rack', '5': 'contact' };
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        if (!this.modal.classList.contains('hidden')) {
          this.modal.classList.add('hidden');
        } else {
          this.experience.focusStation('overview');
        }
      } else if (keyMap[e.key]) {
        this.experience.focusStation(keyMap[e.key]);
      } else if (e.key.toLowerCase() === 'h') {
        const on = this.experience.togglePins();
        togglePinsBtn.textContent = on ? 'PINS: ON' : 'PINS: OFF';
      }
    });
  }
}
