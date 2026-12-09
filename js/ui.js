/**
 * Create Ara — UI Rendering Helpers
 */

window.CREATE_ARA_UI = (() => {
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return 'CA';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function formatSocialLink(handle) {
    const raw = String(handle || '').trim();
    if (!raw) return null;
    if (/^https?:\/\//i.test(raw)) {
      return { label: raw.replace(/^https?:\/\/(www\.)?/i, ''), url: raw };
    }
    const clean = raw.replace(/^@/, '');
    return {
      label: '@' + clean,
      url: 'https://instagram.com/' + encodeURIComponent(clean)
    };
  }

  function formatRelativeDate(ts) {
    const diffSec = Math.max(1, Math.floor((Date.now() - (ts || Date.now())) / 1000));
    if (diffSec < 60) return 'Just now';
    const min = Math.floor(diffSec / 60);
    if (min < 60) return `${min}m ago`;
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function heartSvg(filled) {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="${
      filled ? 'currentColor' : 'none'
    }" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
  }

  function commentSvg() {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
  }

  /**
   * Hand-drawn SVG craft artwork for starter sample posts (no AI images).
   */
  function renderSampleArtwork(theme, aspect = 'square') {
    const art = {
      'crochet-sunflower': `
        <svg viewBox="0 0 320 380" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="380" fill="#E9D6C3"/>
          <rect x="26" y="28" width="268" height="324" rx="20" fill="#C9D7B7" stroke="#6C8554" stroke-width="4" stroke-dasharray="10 6"/>
          <rect x="52" y="54" width="216" height="272" rx="14" fill="#FDFBF7" stroke="#87A06E" stroke-width="3"/>
          <g transform="translate(160 190)">
            <circle r="76" fill="#ECC6AC" stroke="#D15F63" stroke-width="3" stroke-dasharray="6 5"/>
            <g fill="#E39D46">
              <ellipse rx="14" ry="34" transform="rotate(0) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(30) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(60) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(90) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(120) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(150) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(180) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(210) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(240) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(270) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(300) translate(0 -46)"/>
              <ellipse rx="14" ry="34" transform="rotate(330) translate(0 -46)"/>
            </g>
            <circle r="29" fill="#5C2E1D"/>
            <circle r="22" fill="none" stroke="#ECC6AC" stroke-width="2" stroke-dasharray="3 4"/>
          </g>
          <text x="160" y="346" text-anchor="middle" font-family="Caveat, cursive" font-size="22" fill="#5C2E1D">sample craft card</text>
        </svg>`,
      'embroidery-hoop': `
        <svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="320" fill="#E6B9B8"/>
          <rect x="148" y="22" width="24" height="22" rx="4" fill="#B8875A" stroke="#5C2E1D" stroke-width="2.5"/>
          <circle cx="160" cy="166" r="118" fill="#B8875A" stroke="#5C2E1D" stroke-width="3"/>
          <circle cx="160" cy="166" r="104" fill="#F8F1E7" stroke="#5C2E1D" stroke-width="2.5"/>
          <path d="M120 232 Q145 170 142 118 M162 236 Q160 165 172 106 M195 228 Q182 175 204 134" fill="none" stroke="#6C8554" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="142" cy="112" r="14" fill="#D15F63"/>
          <circle cx="172" cy="100" r="16" fill="#D15F63"/>
          <circle cx="206" cy="128" r="12" fill="#E28B5E"/>
          <circle cx="132" cy="156" r="8" fill="#87A06E"/>
          <circle cx="188" cy="164" r="9" fill="#87A06E"/>
          <circle cx="142" cy="112" r="5" fill="#FDFBF7"/>
          <circle cx="172" cy="100" r="5" fill="#FDFBF7"/>
        </svg>`,
      'doodle-page': `
        <svg viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="360" fill="#ECC6AC"/>
          <rect x="34" y="26" width="252" height="308" rx="14" fill="#FDFBF7" stroke="#5C2E1D" stroke-width="3"/>
          <line x1="68" y1="26" x2="68" y2="334" stroke="#E6B9B8" stroke-width="2.5"/>
          <g fill="none" stroke="#5C2E1D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <rect x="112" y="138" width="84" height="72" rx="14" fill="#ECC6AC"/>
            <path d="M196 156 h16 a12 12 0 0 1 0 26 h-16"/>
            <path d="M134 118 q8-12 0-22 M156 116 q8-12 0-22 M176 118 q8-12 0-22"/>
            <circle cx="140" cy="168" r="3" fill="#5C2E1D"/>
            <circle cx="168" cy="168" r="3" fill="#5C2E1D"/>
            <path d="M148 180 q6 7 12 0"/>
            <path d="M98 258 q25-26 48 0 q25-26 48 0 q22-22 44 0" stroke="#87A06E" stroke-width="3"/>
            <path d="M104 74 l8 14 l15 2 l-11 10 l3 15 l-15-7 l-14 7 l3-15 l-11-10 l15-2z" fill="#D15F63"/>
          </g>
        </svg>`,
      'paper-journal': `
        <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg">
          <rect width="360" height="270" fill="#C9D7B7"/>
          <rect x="52" y="34" width="256" height="202" rx="12" fill="#E7D3BC" stroke="#5C2E1D" stroke-width="3"/>
          <rect x="64" y="34" width="24" height="202" fill="#D15F63" opacity="0.88"/>
          <g stroke="#FDFBF7" stroke-width="2.5">
            <line x1="60" y1="68" x2="88" y2="68"/><line x1="60" y1="112" x2="88" y2="112"/>
            <line x1="60" y1="158" x2="88" y2="158"/><line x1="60" y1="202" x2="88" y2="202"/>
          </g>
          <path d="M196 76 C220 96 226 146 196 186 C166 146 172 96 196 76 Z" fill="#87A06E" stroke="#5C2E1D" stroke-width="2.5"/>
          <line x1="196" y1="84" x2="196" y2="196" stroke="#5C2E1D" stroke-width="2.2"/>
          <circle cx="242" cy="118" r="14" fill="#D15F63"/>
          <circle cx="256" cy="144" r="10" fill="#E6B9B8" stroke="#5C2E1D" stroke-width="1.8"/>
        </svg>`,
      'clay-pots': `
        <svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="320" fill="#DFC8B4"/>
          <ellipse cx="160" cy="252" rx="115" ry="20" fill="#C7AC95"/>
          <path d="M74 176 L88 242 Q122 252 152 242 L162 176 Z" fill="#C9735B" stroke="#5C2E1D" stroke-width="3"/>
          <ellipse cx="118" cy="176" rx="44" ry="11" fill="#E59881" stroke="#5C2E1D" stroke-width="3"/>
          <path d="M168 158 L178 240 Q212 252 244 240 L254 158 Z" fill="#D88A72" stroke="#5C2E1D" stroke-width="3"/>
          <ellipse cx="211" cy="158" rx="43" ry="11" fill="#ECC6AC" stroke="#5C2E1D" stroke-width="3"/>
          <path d="M174 202 Q211 214 248 202" fill="none" stroke="#87A06E" stroke-width="8"/>
          <path d="M118 172 C104 136 96 118 112 104 C126 118 126 142 118 172 Z" fill="#87A06E" stroke="#5C2E1D" stroke-width="2.5"/>
          <path d="M211 154 C194 120 194 94 211 82 C228 94 228 120 211 154 Z" fill="#6C8554" stroke="#5C2E1D" stroke-width="2.5"/>
        </svg>`,
      'knitting-beanie': `
        <svg viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="360" fill="#C9D7B7"/>
          <circle cx="160" cy="76" r="30" fill="#ECC6AC" stroke="#5C2E1D" stroke-width="3"/>
          <path d="M68 232 C68 128 110 92 160 92 C210 92 252 128 252 232 Z" fill="#D15F63" stroke="#5C2E1D" stroke-width="3"/>
          <rect x="58" y="220" width="204" height="58" rx="16" fill="#B5474B" stroke="#5C2E1D" stroke-width="3"/>
          <g stroke="#E6B9B8" stroke-width="2.5" stroke-linecap="round">
            <line x1="90" y1="226" x2="90" y2="272"/><line x1="115" y1="226" x2="115" y2="272"/>
            <line x1="140" y1="226" x2="140" y2="272"/><line x1="165" y1="226" x2="165" y2="272"/>
            <line x1="190" y1="226" x2="190" y2="272"/><line x1="215" y1="226" x2="215" y2="272"/>
            <line x1="238" y1="226" x2="238" y2="272"/>
          </g>
        </svg>`,
      'painting-sunset': `
        <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#D15F63"/>
              <stop offset="55%" stop-color="#ECC6AC"/>
              <stop offset="100%" stop-color="#F8F1E7"/>
            </linearGradient>
          </defs>
          <rect width="360" height="270" fill="#FDFBF7"/>
          <rect x="24" y="22" width="312" height="226" rx="10" fill="url(#sky)" stroke="#5C2E1D" stroke-width="3"/>
          <circle cx="190" cy="126" r="32" fill="#FDFBF7" opacity="0.88"/>
          <rect x="24" y="156" width="312" height="92" fill="#87A06E" opacity="0.72"/>
          <path d="M24 166 Q120 152 210 168 T336 160 L336 248 L24 248 Z" fill="#5C2E1D" opacity="0.22"/>
          <path d="M78 214 Q86 152 96 104" fill="none" stroke="#3E1D11" stroke-width="5" stroke-linecap="round"/>
          <path d="M96 104 Q70 92 54 108 M96 104 Q118 86 134 102 M96 104 Q76 116 64 134 M96 104 Q118 112 128 130" fill="none" stroke="#3E1D11" stroke-width="4" stroke-linecap="round"/>
        </svg>`,
      'pipe-cleaner': `
        <svg viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="360" fill="#DFC8B4"/>
          <path d="M160 318 L120 205 L200 205 Z" fill="#E8D2BD" stroke="#5C2E1D" stroke-width="3"/>
          <path d="M160 220 L160 120 M160 220 L125 142 M160 220 L195 144" stroke="#6C8554" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="122" cy="126" rx="22" ry="30" fill="#EA827E" stroke="#5C2E1D" stroke-width="2.5"/>
          <ellipse cx="160" cy="102" rx="24" ry="34" fill="#F6DEC3" stroke="#5C2E1D" stroke-width="2.5"/>
          <ellipse cx="198" cy="128" rx="22" ry="30" fill="#D45F5D" stroke="#5C2E1D" stroke-width="2.5"/>
          <path d="M142 212 Q160 224 178 212" fill="none" stroke="#D15F63" stroke-width="5" stroke-linecap="round"/>
        </svg>`,
      'vision-board': `
        <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg">
          <rect width="360" height="270" fill="#C9A88A"/>
          <rect x="18" y="18" width="324" height="234" rx="14" fill="#DFC3A5" stroke="#5C2E1D" stroke-width="4"/>
          <rect x="40" y="38" width="120" height="92" rx="6" fill="#F6DEC3" stroke="#5C2E1D" stroke-width="2" transform="rotate(-3 100 84)"/>
          <circle cx="100" cy="36" r="6" fill="#D45F5D"/>
          <rect x="182" y="40" width="132" height="84" rx="6" fill="#A9B88B" stroke="#5C2E1D" stroke-width="2" transform="rotate(2 248 82)"/>
          <circle cx="248" cy="38" r="6" fill="#5C2E1D"/>
          <rect x="56" y="148" width="114" height="78" rx="6" fill="#EA827E" stroke="#5C2E1D" stroke-width="2" transform="rotate(2 113 187)"/>
          <rect x="192" y="140" width="116" height="88" rx="6" fill="#FDFBF7" stroke="#5C2E1D" stroke-width="2" transform="rotate(-2 250 184)"/>
          <text x="250" y="190" text-anchor="middle" font-family="Caveat, cursive" font-size="22" fill="#5C2E1D">create joy</text>
        </svg>`,
      'mehandi-mandala': `
        <svg viewBox="0 0 320 380" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="380" fill="#E6C9B0"/>
          <path d="M122 330 L122 240 C100 228 84 196 86 164 C88 150 100 148 106 162 L116 188 L114 96 C114 82 128 80 130 96 L136 162 L144 74 C146 60 162 60 164 74 L166 162 L176 86 C178 72 194 74 192 90 L188 168 L204 114 C208 102 222 106 218 120 L198 228 L194 330 Z" fill="#F2D7BC" stroke="#5C2E1D" stroke-width="3" stroke-linejoin="round"/>
          <g fill="none" stroke="#6E3219" stroke-width="2.2">
            <circle cx="154" cy="224" r="26"/>
            <circle cx="154" cy="224" r="14"/>
            <circle cx="154" cy="224" r="4" fill="#6E3219"/>
            <path d="M154 190 Q162 198 154 206 Q146 198 154 190 M154 242 Q162 250 154 258 Q146 250 154 242"/>
            <path d="M122 224 Q130 216 138 224 Q130 232 122 224 M170 224 Q178 216 186 224 Q178 232 170 224"/>
            <path d="M153 74 L153 130 M122 96 L124 148 M183 88 L180 142" stroke-dasharray="3 4"/>
          </g>
        </svg>`
    };
    const svg = art[theme] || art['crochet-sunflower'];
    return `<div class="sample-art-box aspect-${escapeHtml(aspect)}">${svg}</div>`;
  }

  function getDisplayTitle(item) {
    if (item && item.title && item.title.trim()) return item.title.trim();
    if (item) return `${item.category || 'Handmade'} by ${item.creatorName || 'Maker'}`;
    return 'Handmade Creation';
  }

  function renderMediaCover(item) {
    const label = getDisplayTitle(item);
    if (item.images && item.images.length > 0) {
      const extraBadge =
        item.images.length > 1
          ? `<span class="multi-badge">1 / ${item.images.length} photos</span>`
          : '';
      return `
        <img src="${item.images[0]}" alt="${escapeHtml(label)}" loading="lazy" />
        ${extraBadge}
      `;
    }
    return renderSampleArtwork(item.sampleTheme, item.aspectRatio || 'square');
  }

  function renderAvatarHtml(avatarDataUrl, name) {
    if (avatarDataUrl) {
      return `<img src="${avatarDataUrl}" alt="${escapeHtml(name)}" />`;
    }
    return escapeHtml(getInitials(name));
  }

  function renderFeaturedSpotlight(item, isLiked) {
    if (!item) {
      return `
        <div class="featured-card" style="cursor:default;">
          <span class="featured-ribbon">Featured of the Week</span>
          <div style="padding:1.2rem 0.6rem; text-align:center;">
            <p style="margin:0; font-weight:700;">Share a creation to shine here!</p>
          </div>
        </div>
      `;
    }
    const displayTitle = getDisplayTitle(item);
    const thumb =
      item.images && item.images.length > 0
        ? `<img src="${item.images[0]}" alt="${escapeHtml(displayTitle)}" />`
        : renderSampleArtwork(item.sampleTheme, 'square');

    return `
      <article class="featured-card" data-open-detail="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="Featured creation: ${escapeHtml(displayTitle)}">
        <span class="featured-ribbon">Featured of the Week</span>
        <div class="featured-body">
          <div class="featured-thumb">${thumb}</div>
          <div class="featured-meta">
            <span class="category-badge">${escapeHtml(item.category)}</span>
            <h3>${escapeHtml(displayTitle)}</h3>
            ${item.description ? `<p class="featured-desc">${escapeHtml(item.description)}</p>` : ''}
            <div class="featured-foot">
              <button type="button" class="creator-chip" data-open-creator="${escapeHtml(item.creatorName)}">
                <span class="mini-avatar">${renderAvatarHtml(item.creatorAvatar, item.creatorName)}</span>
                <span>${escapeHtml(item.creatorName)}</span>
              </button>
              <div class="card-stats-group">
                <span class="comment-count-pill" aria-label="${(item.comments || []).length} comments">
                  ${commentSvg()}
                  <span>${(item.comments || []).length}</span>
                </span>
                <button type="button" class="like-pill ${isLiked ? 'liked' : ''}" data-like-id="${escapeHtml(item.id)}" aria-label="Love this creation">
                  ${heartSvg(isLiked)}
                  <span>${item.likes || 0}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderCreationCard(item, isLiked) {
    const displayTitle = getDisplayTitle(item);
    return `
      <article class="craft-card" data-open-detail="${escapeHtml(item.id)}">
        <div class="craft-media">
          ${renderMediaCover(item)}
        </div>
        <div class="craft-card-body">
          <span class="category-badge">${escapeHtml(item.category)}</span>
          ${item.title ? `<h3 class="craft-title">${escapeHtml(item.title)}</h3>` : ''}
          ${item.description ? `<p class="craft-excerpt">${escapeHtml(item.description)}</p>` : ''}
          <div class="craft-card-foot">
            <button type="button" class="creator-chip" data-open-creator="${escapeHtml(item.creatorName)}">
              <span class="mini-avatar">${renderAvatarHtml(item.creatorAvatar, item.creatorName)}</span>
              <span>${escapeHtml(item.creatorName)}</span>
            </button>
            <div class="card-stats-group">
              <span class="comment-count-pill" aria-label="${(item.comments || []).length} comments">
                ${commentSvg()}
                <span>${(item.comments || []).length}</span>
              </span>
              <button type="button" class="like-pill ${isLiked ? 'liked' : ''}" data-like-id="${escapeHtml(item.id)}" aria-label="Love ${escapeHtml(displayTitle)}">
                ${heartSvg(isLiked)}
                <span>${item.likes || 0}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderTeamGrid(members) {
    return members
      .map((m) => {
        const initials = getInitials(m.name);
        const nameHtml = m.instagram
          ? `<a href="${escapeHtml(m.instagram)}" target="_blank" rel="noopener noreferrer" class="team-name-link" title="Visit ${escapeHtml(m.name)} on Instagram">
               <span>${escapeHtml(m.name)}</span>
               <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
             </a>`
          : escapeHtml(m.name);
        return `
          <article class="team-polaroid" style="--tilt:${escapeHtml(m.tilt || '0deg')}" data-accent="${escapeHtml(m.accent || 'coral')}">
            <div class="team-photo-ring">
              <div class="team-photo-inner">
                <img
                  src="${escapeHtml(m.photo)}"
                  alt="${escapeHtml(m.name)}"
                  onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                />
                <span class="team-initials" style="display:none;" aria-hidden="true">${escapeHtml(initials)}</span>
              </div>
            </div>
            <h3 class="team-name">${nameHtml}</h3>
            <p class="team-qual">${escapeHtml(m.qualification)}</p>
            <span class="team-role">${escapeHtml(m.role)}</span>
            <p class="team-bio">${escapeHtml(m.bio)}</p>
          </article>
        `;
      })
      .join('');
  }

  function renderDetailView(item, isLiked) {
    const displayTitle = getDisplayTitle(item);
    const slides =
      item.images && item.images.length > 0
        ? item.images.map(
            (src, idx) =>
              `<div class="carousel-slide"><img src="${src}" alt="${escapeHtml(displayTitle)} photo ${idx + 1}" /></div>`
          )
        : [
            `<div class="carousel-slide">${renderSampleArtwork(
              item.sampleTheme,
              item.aspectRatio || 'square'
            )}</div>`
          ];

    const multi = slides.length > 1;
    const social = formatSocialLink(item.socialHandle);
    const comments = item.comments || [];

    return `
      <div class="detail-layout">
        <div class="carousel-card">
          <div class="carousel-viewport" id="detail-carousel" data-count="${slides.length}">
            <div class="carousel-track" id="carousel-track">
              ${slides.join('')}
            </div>
            ${
              multi
                ? `<button type="button" class="carousel-arrow prev" id="carousel-prev" aria-label="Previous photo">&lsaquo;</button>
                   <button type="button" class="carousel-arrow next" id="carousel-next" aria-label="Next photo">&rsaquo;</button>`
                : ''
            }
          </div>
          ${
            multi
              ? `<div class="carousel-dots" id="carousel-dots">
                   ${slides
                     .map(
                       (_, idx) =>
                         `<button type="button" class="carousel-dot ${idx === 0 ? 'active' : ''}" data-slide="${idx}" aria-label="Photo ${idx + 1}"></button>`
                     )
                     .join('')}
                 </div>`
              : ''
          }
        </div>

        <div>
          <div class="detail-info-card">
            <div class="detail-top-badges">
              <span class="category-badge">${escapeHtml(item.category)}</span>
              ${item.timeTaken ? `<span class="opt">Time: ${escapeHtml(item.timeTaken)}</span>` : ''}
            </div>

            <h1 class="detail-title">${escapeHtml(displayTitle)}</h1>

            <div class="detail-creator-row">
              <div class="detail-creator-left">
                <div class="detail-avatar">${renderAvatarHtml(item.creatorAvatar, item.creatorName)}</div>
                <div>
                  <button type="button" class="detail-creator-btn" data-open-creator="${escapeHtml(item.creatorName)}">
                    ${escapeHtml(item.creatorName)}
                  </button>
                  ${
                    social
                      ? `<div><a href="${escapeHtml(social.url)}" target="_blank" rel="noopener noreferrer" class="social-link-chip">${escapeHtml(social.label)}</a></div>`
                      : `<div class="opt">Posted ${formatRelativeDate(item.createdAt)}</div>`
                  }
                </div>
              </div>
              <button type="button" class="btn btn-soft btn-sm" data-open-creator="${escapeHtml(item.creatorName)}">
                More by maker
              </button>
            </div>

            ${
              item.description
                ? `<div class="detail-section">
                     <h4>About this creation</h4>
                     <p>${escapeHtml(item.description)}</p>
                   </div>`
                : ''
            }

            ${
              item.materials
                ? `<div class="detail-section">
                     <h4>Materials used</h4>
                     <p>${escapeHtml(item.materials)}</p>
                   </div>`
                : ''
            }

            ${
              item.howIMadeIt
                ? `<div class="how-note-box">
                     <h4 style="margin:0 0 0.25rem; font-size:0.82rem; text-transform:uppercase; color:var(--text-muted);">How I made it</h4>
                     <p style="margin:0;">${escapeHtml(item.howIMadeIt)}</p>
                   </div>`
                : ''
            }

            ${
              item.tags && item.tags.length > 0
                ? `<div class="detail-section">
                     <h4>Tags</h4>
                     <div class="tag-list">
                       ${item.tags
                         .map(
                           (t) =>
                             `<button type="button" class="tag-chip" data-filter-tag="${escapeHtml(t)}">#${escapeHtml(t)}</button>`
                         )
                         .join('')}
                     </div>
                   </div>`
                : ''
            }

            <div class="detail-action-bar">
              <button type="button" class="like-pill ${isLiked ? 'liked' : ''}" id="detail-like-btn" data-like-id="${escapeHtml(item.id)}">
                ${heartSvg(isLiked)}
                <span>${item.likes || 0} ${item.likes === 1 ? 'Love' : 'Loves'}</span>
              </button>

              <button type="button" class="btn btn-ghost btn-sm" id="open-report-btn" data-report-id="${escapeHtml(item.id)}">
                Report post
              </button>
            </div>
          </div>

          <div class="comments-card">
            <h3>Maker Notes &amp; Comments (${comments.length})</h3>
            <form id="comment-form" class="comment-form" data-creation-id="${escapeHtml(item.id)}">
              <input type="text" id="comment-author" class="form-input" placeholder="Your name *" required maxlength="50" />
              <textarea id="comment-text" class="form-input form-textarea" rows="2" placeholder="Leave an encouraging note... *" required maxlength="400"></textarea>
              <div style="display:flex; justify-content:flex-end;">
                <button type="submit" class="btn btn-sage btn-sm">Post Comment</button>
              </div>
            </form>

            <div class="comment-list">
              ${
                comments.length === 0
                  ? `<p class="opt" style="margin:0;">No comments yet — be the first to leave a warm note!</p>`
                  : comments
                      .slice()
                      .reverse()
                      .map(
                        (c) => `
                        <div class="comment-item">
                          <div class="comment-head">
                            <span class="comment-author">${escapeHtml(c.author)}</span>
                            <span class="comment-date">${formatRelativeDate(c.createdAt)}</span>
                          </div>
                          <div>${escapeHtml(c.text)}</div>
                        </div>
                      `
                      )
                      .join('')
              }
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCreatorHeader(creatorName, posts) {
    const withAvatar = posts.find((p) => p.creatorAvatar);
    const withSocial = posts.find((p) => p.socialHandle);
    const social = withSocial ? formatSocialLink(withSocial.socialHandle) : null;
    const totalLikes = posts.reduce((sum, p) => sum + (p.likes || 0), 0);

    return `
      <div class="creator-big-avatar">
        ${
          withAvatar
            ? `<img src="${withAvatar.creatorAvatar}" alt="${escapeHtml(creatorName)}" />`
            : escapeHtml(getInitials(creatorName))
        }
      </div>
      <div>
        <span class="handwritten-tag">Maker Showcase</span>
        <h1 class="page-title" style="margin:0.1rem 0 0.25rem;">${escapeHtml(creatorName)}</h1>
        <p style="margin:0; color:var(--text-muted); font-weight:700;">
          ${posts.length} ${posts.length === 1 ? 'creation' : 'creations'} shared &bull; ${totalLikes} ${totalLikes === 1 ? 'love' : 'loves'} received
          ${
            social
              ? ` &bull; <a href="${escapeHtml(social.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(social.label)}</a>`
              : ''
          }
        </p>
      </div>
    `;
  }

  function renderAdminGate() {
    return `
      <div class="admin-card">
        <span class="handwritten-tag">Core Team Only</span>
        <h1 class="page-title">Team Admin</h1>
        <p class="page-subtitle">
          Enter the Team Admin password to feature creations or delete uploads and reports.
        </p>
        <form id="admin-login-form" style="max-width:360px;">
          <div class="form-group">
            <label for="admin-passcode" class="form-label">Password</label>
            <input type="password" id="admin-passcode" class="form-input" placeholder="Enter password..." required autocomplete="current-password" />
          </div>
          <div id="admin-login-error" class="form-error hidden" role="alert"></div>
          <button type="submit" id="admin-login-submit" class="btn btn-primary">Unlock Team Admin</button>
        </form>
      </div>
    `;
  }

  function renderAdminDashboard({ creations, reports, activeTab, adminEmail }) {
    const uploads = creations.filter((c) => !c.isSample);
    let bodyHtml = '';

    if (activeTab === 'reports') {
      bodyHtml =
        reports.length === 0
          ? `<p class="opt">No open reports. Everything looks cozy!</p>`
          : `<div class="admin-list">
              ${reports
                .map(
                  (r) => `
                  <div class="admin-row">
                    <div>
                      <strong>${escapeHtml(r.creationTitle || 'Creation')}</strong> &mdash; <span style="color:var(--coral); font-weight:800;">${escapeHtml(r.reason)}</span>
                      <div class="opt">Creator: ${escapeHtml(r.creatorName || 'Unknown')} &bull; ${formatRelativeDate(r.createdAt)}</div>
                      ${r.details ? `<div style="margin-top:0.25rem; font-size:0.88rem;">"${escapeHtml(r.details)}"</div>` : ''}
                    </div>
                    <div class="admin-row-actions">
                      ${
                        r.creationId
                          ? `<button type="button" class="btn btn-soft btn-sm" data-open-detail="${escapeHtml(r.creationId)}">View Post</button>`
                          : ''
                      }
                      <button type="button" class="btn btn-sage btn-sm" data-admin-dismiss-report="${escapeHtml(r.id)}">Dismiss</button>
                      ${
                        r.creationId
                          ? `<button type="button" class="btn btn-primary btn-sm" data-admin-delete="${escapeHtml(r.creationId)}">Delete Post</button>`
                          : ''
                      }
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>`;
    } else {
      bodyHtml =
        uploads.length === 0
          ? `<p class="opt">No maker uploads in the database yet.</p>`
          : `<div class="admin-list">
              ${uploads
                .map((c) => {
                  const thumb =
                    c.images && c.images.length > 0
                      ? `<img src="${escapeHtml(c.images[0])}" alt="${escapeHtml(getDisplayTitle(c))}" style="width:54px; height:54px; object-fit:cover; border-radius:10px; border:1.5px solid var(--border-soft); flex-shrink:0;" />`
                      : '';
                  return `
                  <div class="admin-row">
                    <div style="display:flex; align-items:center; gap:0.8rem;">
                      ${thumb}
                      <div>
                        <strong>${escapeHtml(getDisplayTitle(c))}</strong>
                        ${c.featured ? `<span class="category-badge" style="background:var(--coral); color:#fff; margin-left:0.35rem;">Featured</span>` : ''}
                        <div class="opt">By ${escapeHtml(c.creatorName)} &bull; ${escapeHtml(c.category)} &bull; ${c.likes || 0} loves &bull; ${formatRelativeDate(c.createdAt)}</div>
                      </div>
                    </div>
                    <div class="admin-row-actions">
                      ${
                        !c.featured
                          ? `<button type="button" class="btn btn-sage btn-sm" data-admin-feature="${escapeHtml(c.id)}">Set Featured</button>`
                          : ''
                      }
                      <button type="button" class="btn btn-soft btn-sm" data-open-detail="${escapeHtml(c.id)}">View</button>
                      <button type="button" class="btn btn-primary btn-sm" data-admin-delete="${escapeHtml(c.id)}">Delete</button>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>`;
    }

    return `
      <div class="admin-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem;">
          <div>
            <span class="handwritten-tag">Moderation Desk</span>
            <h1 class="page-title" style="margin:0;">Team Admin</h1>
          </div>
          <button type="button" id="admin-logout-btn" class="btn btn-soft btn-sm">Sign Out</button>
        </div>

        <div class="admin-tabs">
          <button type="button" class="cat-pill ${activeTab === 'posts' ? 'active' : ''}" data-admin-tab="posts">Uploads (${uploads.length})</button>
          <button type="button" class="cat-pill ${activeTab === 'reports' ? 'active' : ''}" data-admin-tab="reports">Reports (${reports.length})</button>
        </div>

        ${bodyHtml}
      </div>
    `;
  }

  return {
    escapeHtml,
    renderFeaturedSpotlight,
    renderCreationCard,
    renderTeamGrid,
    renderDetailView,
    renderCreatorHeader,
    renderAdminGate,
    renderAdminDashboard
  };
})();
