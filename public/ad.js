(function () {
  const config = window.ADS_CONFIG || {};
  const BASE_URL = config.baseUrl || '';
  const REFRESH_INTERVAL = config.refreshInterval || 30000;

  // Track which campaign IDs are already displayed on the page (multi-slot deduplication)
  const displayedCampaigns = new Set();

  // Detect device type
  function getDevice() {
    return window.innerWidth < 768 ? 'mobile' : 'desktop';
  }

  // Get ad slot size (width x height)
  function getSlotSize(el) {
    const rect = el.getBoundingClientRect();
    return Math.round(rect.width) + 'x' + Math.round(rect.height);
  }

  // Fetch ad from server
  async function fetchAd(slot) {
    const placementId = slot.getAttribute('data-placement');
    if (!placementId) return;

    const size = getSlotSize(slot);
    const device = getDevice();
    const slotPriority = slot.getAttribute('data-priority') || 1;

    // Exclude campaigns already shown on the page
    const excludeCampaigns = Array.from(displayedCampaigns).join(',');

    const url = `${BASE_URL}/api/ads/serve?placementId=${encodeURIComponent(
      placementId
    )}&device=${encodeURIComponent(device)}&size=${encodeURIComponent(size)}&exclude=${encodeURIComponent(
      excludeCampaigns
    )}&priority=${encodeURIComponent(slotPriority)}`;

    try {
      const res = await fetch(url);
      const data = await res.json();
      if (!data || !data.ad) return;

      // Mark campaign as displayed
      if (data.ad.campaignId) displayedCampaigns.add(data.ad.campaignId);

      renderAd(slot, data.ad);
    } catch (err) {
      console.error('Ad fetch error:', err);
    }
  }

  // Render ad into slot
  function renderAd(slot, ad) {
    slot.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.style.cursor = 'pointer';
    wrapper.style.width = '100%';

    if (ad.type === 'banner' && ad.imageUrl) {
      const img = document.createElement('img');
      img.src = ad.imageUrl;
      img.alt = ad.title || 'Advertisement';
      img.style.width = '100%';
      img.loading = 'lazy';
      wrapper.appendChild(img);
    } else {
      const text = document.createElement('div');
      text.textContent = ad.title || 'Sponsored';
      text.style.fontSize = '14px';
      wrapper.appendChild(text);
    }

    wrapper.onclick = () => {
      window.open(ad.clickUrl, '_blank', 'noopener');
    };

    slot.appendChild(wrapper);
  }

  // Observe ad slot for lazy loading
  function observeSlot(slot) {
    if (!('IntersectionObserver' in window)) {
      fetchAd(slot);
      startRefresh(slot);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            fetchAd(slot);
            startRefresh(slot);
            observer.unobserve(slot);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(slot);
  }

  // Auto-refresh for slot
  function startRefresh(slot) {
    if (slot._adsInterval) return;

    slot._adsInterval = setInterval(() => {
      const rect = slot.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
        fetchAd(slot);
      }
    }, REFRESH_INTERVAL);
  }

  // Initialize all ad slots
  function init() {
    const slots = document.querySelectorAll('[data-placement]');
    if (!slots.length) return;

    slots.forEach((slot) => {
      observeSlot(slot);

      // Refresh ads on window resize (responsive)
      window.addEventListener('resize', () => fetchAd(slot));
    });
  }

  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init);
  }
})();
