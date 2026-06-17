// ============================================
// AUTO LANGUAGE TRANSLATE BUTTON
// Detects visitor country → shows translate btn
// Uses Google Translate widget under the hood
// Default: English. Translates only on click.
// ============================================

(function () {
  'use strict';

  // Country → Google Translate language code
  const COUNTRY_LANG = {
    // Asia
    IN: 'hi', PK: 'ur', BD: 'bn', NP: 'ne', LK: 'si',
    JP: 'ja', KR: 'ko', CN: 'zh-CN', TW: 'zh-TW', HK: 'zh-TW',
    TH: 'th', VN: 'vi', ID: 'id', MY: 'ms', PH: 'tl', MM: 'my',
    KH: 'km', LA: 'lo', MN: 'mn',
    // Middle East
    AE: 'ar', SA: 'ar', QA: 'ar', KW: 'ar', BH: 'ar', OM: 'ar',
    IQ: 'ar', JO: 'ar', LB: 'ar', EG: 'ar', IL: 'he', IR: 'fa', TR: 'tr',
    // Europe
    DE: 'de', FR: 'fr', IT: 'it', ES: 'es', PT: 'pt', NL: 'nl',
    BE: 'nl', AT: 'de', CH: 'de', SE: 'sv', NO: 'no', DK: 'da',
    FI: 'fi', PL: 'pl', CZ: 'cs', SK: 'sk', HU: 'hu', RO: 'ro',
    BG: 'bg', HR: 'hr', RS: 'sr', UA: 'uk', RU: 'ru', GR: 'el',
    // Americas
    BR: 'pt', MX: 'es', AR: 'es', CL: 'es', CO: 'es', PE: 'es',
    VE: 'es', EC: 'es', BO: 'es', PY: 'es', UY: 'es',
    // Africa
    ET: 'am', KE: 'sw', TZ: 'sw', NG: 'yo', ZA: 'af',
    MA: 'ar', DZ: 'ar', TN: 'ar', LY: 'ar',
  };

  // Human-readable language names
  const LANG_NAMES = {
    hi: 'हिन्दी', ur: 'اردو', bn: 'বাংলা', ne: 'नेपाली', si: 'සිංහල',
    ja: '日本語', ko: '한국어', 'zh-CN': '中文', 'zh-TW': '繁體中文',
    th: 'ไทย', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu',
    tl: 'Filipino', my: 'မြန်မာ', km: 'ខ្មែរ', lo: 'ລາວ', mn: 'Монгол',
    ar: 'العربية', he: 'עברית', fa: 'فارسی', tr: 'Türkçe',
    de: 'Deutsch', fr: 'Français', it: 'Italiano', es: 'Español',
    pt: 'Português', nl: 'Nederlands', sv: 'Svenska', no: 'Norsk',
    da: 'Dansk', fi: 'Suomi', pl: 'Polski', cs: 'Čeština',
    sk: 'Slovenčina', hu: 'Magyar', ro: 'Română', bg: 'Български',
    hr: 'Hrvatski', sr: 'Српски', uk: 'Українська', ru: 'Русский',
    el: 'Ελληνικά', am: 'አማርኛ', sw: 'Kiswahili', yo: 'Yorùbá',
    af: 'Afrikaans',
  };

  let detectedLang = null;
  let isTranslated = false;

  // Inject styles
  function injectStyles() {
    if (document.getElementById('translate-btn-styles')) return;
    const style = document.createElement('style');
    style.id = 'translate-btn-styles';
    style.textContent = `
      /* Hide Google Translate bar and widget */
      .goog-te-banner-frame, #google_translate_element,
      .skiptranslate, .goog-te-spinner-pos {
        display: none !important;
      }
      body { top: 0 !important; }

      #translate-float-btn {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 9998;
        background: rgba(15, 23, 42, 0.95);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(129, 140, 248, 0.3);
        color: #e2e8f0;
        padding: 12px 18px;
        border-radius: 12px;
        font-size: 0.85rem;
        font-family: 'Inter', sans-serif;
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        animation: translateBtnIn 0.5s cubic-bezier(0.23, 1, 0.32, 1);
        transition: all 0.3s ease;
      }
      #translate-float-btn:hover {
        border-color: rgba(129, 140, 248, 0.6);
        box-shadow: 0 8px 32px rgba(129, 140, 248, 0.2);
        transform: translateY(-2px);
      }
      #translate-float-btn.translated {
        border-color: rgba(16, 185, 129, 0.4);
      }
      #translate-float-btn .translate-icon {
        font-size: 1.1rem;
      }
      #translate-float-btn .translate-close {
        background: none;
        border: none;
        color: #94a3b8;
        cursor: pointer;
        font-size: 14px;
        padding: 2px 6px;
        margin-left: 4px;
        border-radius: 4px;
        transition: color 0.2s, background 0.2s;
      }
      #translate-float-btn .translate-close:hover {
        color: #fff;
        background: rgba(255,255,255,0.1);
      }
      @keyframes translateBtnIn {
        from { opacity: 0; transform: translateY(20px) scale(0.95); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
    `;
    document.head.appendChild(style);
  }

  // Load Google Translate API
  function loadGoogleTranslate() {
    return new Promise((resolve) => {
      // Create hidden container for widget
      const container = document.createElement('div');
      container.id = 'google_translate_element';
      container.style.display = 'none';
      document.body.appendChild(container);

      // Define the callback
      window.googleTranslateElementInit = function () {
        new google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            autoDisplay: false,
            layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
          },
          'google_translate_element'
        );
        resolve();
      };

      // Load the script
      const script = document.createElement('script');
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.onerror = () => resolve(); // fail silently
      document.head.appendChild(script);
    });
  }

  // Trigger translation via Google Translate widget
  function triggerTranslation(langCode) {
    // Google Translate uses a select element to trigger translation
    const maxAttempts = 20;
    let attempts = 0;

    const tryTranslate = () => {
      const select = document.querySelector('.goog-te-combo');
      if (select) {
        select.value = langCode;
        select.dispatchEvent(new Event('change'));
        return true;
      }
      attempts++;
      if (attempts < maxAttempts) {
        setTimeout(tryTranslate, 300);
      }
      return false;
    };

    tryTranslate();
  }

  // Restore to English
  function restoreEnglish() {
    // Set cookie to remove translation
    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = 'en';
      select.dispatchEvent(new Event('change'));
    }
    // Also try the iframe approach
    const frame = document.querySelector('.goog-te-banner-frame');
    if (frame) {
      const btn = frame.contentDocument.querySelector('.goog-close-link');
      if (btn) btn.click();
    }
  }

  // Show the floating translate button
  function showTranslateButton(langCode, langName) {
    injectStyles();

    const btn = document.createElement('div');
    btn.id = 'translate-float-btn';
    btn.innerHTML = `
      <span class="translate-icon">🌐</span>
      <span class="translate-label">Translate to <strong>${langName}</strong></span>
    `;

    let googleLoaded = false;

    btn.addEventListener('click', async () => {
      if (isTranslated) {
        // Restore to English
        restoreEnglish();
        isTranslated = false;
        btn.classList.remove('translated');
        btn.querySelector('.translate-label').innerHTML =
          `Translate to <strong>${langName}</strong>`;
        btn.querySelector('.translate-icon').textContent = '🌐';
        return;
      }

      // Show loading state
      btn.querySelector('.translate-label').innerHTML = 'Translating...';
      btn.querySelector('.translate-icon').textContent = '⏳';

      // Load Google Translate if not loaded
      if (!googleLoaded) {
        await loadGoogleTranslate();
        googleLoaded = true;
        // Wait a bit for the widget to initialize
        await new Promise((r) => setTimeout(r, 1000));
      }

      // Trigger translation
      triggerTranslation(langCode);
      isTranslated = true;

      // Update button state after a short delay
      setTimeout(() => {
        btn.classList.add('translated');
        btn.querySelector('.translate-label').innerHTML =
          `Viewing in <strong>${langName}</strong> · Click to restore English`;
        btn.querySelector('.translate-icon').textContent = '✅';
      }, 1500);
    });

    document.body.appendChild(btn);
  }

  // Main init
  async function init() {
    try {
      // Use the same geolocation data if currency.js already fetched it
      // Otherwise fetch it ourselves
      let countryCode = null;

      // Check if currency.js stored the country
      if (window.__detectedCountry) {
        countryCode = window.__detectedCountry;
      } else {
        const geoRes = await fetch('https://ipapi.co/json/', {
          signal: AbortSignal.timeout(5000),
        });
        if (!geoRes.ok) return;
        const geoData = await geoRes.json();
        countryCode = geoData.country_code;
      }

      // Don't show for Sri Lanka or English-speaking countries
      const englishCountries = ['US', 'GB', 'AU', 'NZ', 'CA', 'IE', 'ZA'];
      if (!countryCode || countryCode === 'LK' || englishCountries.includes(countryCode)) return;

      const langCode = COUNTRY_LANG[countryCode];
      if (!langCode) return;

      const langName = LANG_NAMES[langCode] || langCode;

      // Show button after a short delay (let the page settle)
      setTimeout(() => showTranslateButton(langCode, langName), 1500);

    } catch (e) {
      console.log('Translate detection skipped:', e.message);
    }
  }

  // Run after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
