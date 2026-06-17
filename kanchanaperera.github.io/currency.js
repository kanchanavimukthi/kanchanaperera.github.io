// ============================================
// AUTO CURRENCY CONVERTER
// Detects visitor country → converts LKR prices
// ============================================

(function () {
  'use strict';

  // Country → currency code mapping (major ones)
  const COUNTRY_CURRENCY = {
    US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD',
    EU: 'EUR', DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR',
    BE: 'EUR', AT: 'EUR', IE: 'EUR', PT: 'EUR', FI: 'EUR', GR: 'EUR',
    IN: 'INR', PK: 'PKR', BD: 'BDT', NP: 'NPR', LK: 'LKR',
    JP: 'JPY', KR: 'KRW', CN: 'CNY', TW: 'TWD', HK: 'HKD',
    SG: 'SGD', MY: 'MYR', TH: 'THB', PH: 'PHP', ID: 'IDR', VN: 'VND',
    AE: 'AED', SA: 'SAR', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR',
    ZA: 'ZAR', NG: 'NGN', KE: 'KES', EG: 'EGP',
    BR: 'BRL', MX: 'MXN', AR: 'ARS', CL: 'CLP', CO: 'COP',
    TR: 'TRY', RU: 'RUB', UA: 'UAH', PL: 'PLN', CZ: 'CZK',
    SE: 'SEK', NO: 'NOK', DK: 'DKK', CH: 'CHF', HU: 'HUF', RO: 'RON',
    IL: 'ILS', MM: 'MMK', KH: 'KHR', LA: 'LAK',
  };

  // Currency symbols for display
  const CURRENCY_SYMBOLS = {
    USD: '$', GBP: '£', EUR: '€', CAD: 'C$', AUD: 'A$', NZD: 'NZ$',
    INR: '₹', PKR: 'Rs', BDT: '৳', NPR: 'Rs', LKR: 'LKR',
    JPY: '¥', KRW: '₩', CNY: '¥', TWD: 'NT$', HKD: 'HK$',
    SGD: 'S$', MYR: 'RM', THB: '฿', PHP: '₱', IDR: 'Rp', VND: '₫',
    AED: 'AED', SAR: 'SAR', QAR: 'QAR', KWD: 'KD', BHD: 'BD', OMR: 'OMR',
    ZAR: 'R', NGN: '₦', KES: 'KSh', EGP: 'E£',
    BRL: 'R$', MXN: 'MX$', ARS: 'AR$', CLP: 'CL$', COP: 'CO$',
    TRY: '₺', RUB: '₽', UAH: '₴', PLN: 'zł', CZK: 'Kč',
    SEK: 'kr', NOK: 'kr', DKK: 'kr', CHF: 'CHF', HUF: 'Ft', RON: 'lei',
    ILS: '₪', MMK: 'K', KHR: '៛', LAK: '₭',
  };

  // Format number with commas
  function formatNumber(num, currency) {
    // JPY, KRW, VND, IDR — no decimals (large unit currencies)
    const noDecimals = ['JPY', 'KRW', 'VND', 'IDR', 'CLP', 'HUF', 'KHR', 'LAK', 'MMK'];
    const decimals = noDecimals.includes(currency) ? 0 : 2;

    // Round to nice numbers for cleaner display
    if (decimals === 0) {
      num = Math.round(num);
    } else {
      // Round to nearest .50 or whole for small currencies
      num = Math.round(num * 100) / 100;
    }

    return num.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  // Create the currency badge notification
  function showCurrencyBadge(currencyCode, symbol) {
    const badge = document.createElement('div');
    badge.id = 'currency-badge';
    badge.innerHTML = `
      <span class="currency-badge-icon">🌍</span>
      <span>Prices shown in <strong>${symbol} (${currencyCode})</strong></span>
      <button class="currency-badge-close" aria-label="Close">✕</button>
    `;
    badge.style.cssText = `
      position: fixed; bottom: 20px; left: 20px; z-index: 9999;
      background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(12px);
      border: 1px solid rgba(129, 140, 248, 0.3);
      color: #e2e8f0; padding: 12px 18px;
      border-radius: 12px; font-size: 0.85rem; font-family: 'Inter', sans-serif;
      display: flex; align-items: center; gap: 8px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.4);
      animation: currencyBadgeIn 0.5s cubic-bezier(0.23, 1, 0.32, 1);
      transition: opacity 0.3s, transform 0.3s;
    `;

    // Add animation keyframes
    if (!document.getElementById('currency-badge-styles')) {
      const style = document.createElement('style');
      style.id = 'currency-badge-styles';
      style.textContent = `
        @keyframes currencyBadgeIn {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .currency-badge-close {
          background: none; border: none; color: #94a3b8; cursor: pointer;
          font-size: 14px; padding: 2px 6px; border-radius: 4px;
          transition: color 0.2s, background 0.2s;
        }
        .currency-badge-close:hover {
          color: #fff; background: rgba(255,255,255,0.1);
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(badge);

    // Close button
    badge.querySelector('.currency-badge-close').addEventListener('click', () => {
      badge.style.opacity = '0';
      badge.style.transform = 'translateY(20px)';
      setTimeout(() => badge.remove(), 300);
    });

    // Auto-hide after 8 seconds
    setTimeout(() => {
      if (badge.parentNode) {
        badge.style.opacity = '0';
        badge.style.transform = 'translateY(20px)';
        setTimeout(() => badge.remove(), 300);
      }
    }, 8000);
  }

  // Convert all prices on the page
  function convertPrices(rate, currencyCode) {
    const symbol = CURRENCY_SYMBOLS[currencyCode] || currencyCode;
    const amounts = document.querySelectorAll('.pricing-amount[data-lkr]');
    const currencies = document.querySelectorAll('.pricing-currency');

    amounts.forEach((el) => {
      const lkrValue = parseFloat(el.getAttribute('data-lkr'));
      if (isNaN(lkrValue)) return;
      const converted = lkrValue * rate;
      el.textContent = formatNumber(converted, currencyCode);
    });

    currencies.forEach((el) => {
      el.textContent = symbol;
    });

    showCurrencyBadge(currencyCode, symbol);
  }

  // Main: detect country, fetch rate, convert
  async function init() {
    try {
      // Step 1: Detect country via free IP geolocation
      const geoRes = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(5000) });
      if (!geoRes.ok) return;
      const geoData = await geoRes.json();
      const countryCode = geoData.country_code;

      // Share with other scripts (translate.js)
      window.__detectedCountry = countryCode;

      // If visitor is in Sri Lanka, no conversion needed
      if (!countryCode || countryCode === 'LK') return;

      const targetCurrency = COUNTRY_CURRENCY[countryCode];
      if (!targetCurrency || targetCurrency === 'LKR') return;

      // Step 2: Fetch exchange rate (LKR → target)
      // Using free exchangerate.host API (no key needed)
      const rateRes = await fetch(
        `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/lkr.json`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (!rateRes.ok) return;
      const rateData = await rateRes.json();
      const rate = rateData.lkr[targetCurrency.toLowerCase()];

      if (!rate || rate <= 0) return;

      // Step 3: Convert all prices
      convertPrices(rate, targetCurrency);

    } catch (e) {
      // Silently fail — visitor just sees LKR prices (default)
      console.log('Currency detection skipped:', e.message);
    }
  }

  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
