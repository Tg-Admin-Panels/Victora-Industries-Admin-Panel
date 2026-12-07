// Website files used when no custom banner is saved (same paths as in the website HTML)
export const WEBSITE_URL = (import.meta.env.VITE_WEBSITE_URL || '').replace(/\/$/, '');

export const BANNER_DEFAULTS = {
  overview: { video: 'videos/company/overview-banner.mp4', image: 'images/mainbuildingimage.png' },
  milestones: { video: 'videos/company/milestones-banner.mp4', image: 'images/about-factory.webp' },
  'manufacturing-plants': { video: 'videos/company/plants-banner.mp4', image: 'images/plants/plants-banner.webp' },
  'press-shop': { video: 'videos/infrastructure/press-shop-banner.mp4', image: 'images/press-shop/press-shop-04-big.jpg' },
  'weld-shop': { video: 'videos/infrastructure/weld-shop-banner.mp4', image: 'images/weld-shop/weld-shop-03-big.jpg' },
  'flexible-mfg': { video: 'videos/infrastructure/flexible-mfg-banner.mp4', image: 'images/flexible-mfg/flexible-shop-02-big.jpg' },
  'tool-design': { video: 'videos/infrastructure/tool-design-banner.mp4', image: 'images/tool-design/tool-design-03-big.jpg' },
  'tool-room': { video: 'videos/infrastructure/tool-room-banner.mp4', image: 'images/tool-room/tool-room-01-big.jpg' },
  'our-warehouse': { video: 'videos/infrastructure/warehouse-banner.mp4', image: 'images/infrastructure/infra-4.webp' },
};

// Full URL of a website default file – '' when VITE_WEBSITE_URL is not set
export const defaultFile = (page, kind) => {
  const path = BANNER_DEFAULTS[page]?.[kind];
  return WEBSITE_URL && path ? `${WEBSITE_URL}/${path}` : '';
};

export const pageUrl = (page) => (WEBSITE_URL ? `${WEBSITE_URL}/${page}.html` : '');
