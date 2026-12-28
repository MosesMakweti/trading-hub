UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/fundednext.png",
    "format": "png",
    "source": "https://fundednext.com/images/fundednext-logo-white.png",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/fundednext.png",
    "format": "png",
    "source": "https://fundednext.com",
    "kind": "icon",
    "status": "legacy"
  }
]$assets$::jsonb) WHERE slug='fundednext';
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/topstep.webp",
    "format": "webp",
    "source": "https://cdn.prod.website-files.com/69e902b0a74d3d99a517f56d/6a299fdfbdc3a918fdf4b3ff_topstep_logo-white.webp",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/topstep.png",
    "format": "png",
    "source": "https://topstep.com",
    "kind": "icon",
    "status": "legacy"
  }
]$assets$::jsonb) WHERE slug='topstep';
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/alpha-futures.svg",
    "format": "svg",
    "source": "https://alpha-futures.com/images/Alpha-Future-Logo-SVG.svg",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/alpha-futures.jpg",
    "format": "jpg",
    "source": "https://alpha-futures.com",
    "kind": "icon",
    "status": "legacy"
  }
]$assets$::jsonb) WHERE slug='alpha-futures';
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/tradeday.svg",
    "format": "svg",
    "source": "https://cdn.prod.website-files.com/696509b94e1d014f63369766/69a7eba5be02d8b5211b0ae2_TradeDay%20logo.svg",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/tradeday.png",
    "format": "png",
    "source": "https://tradeday.com",
    "kind": "icon",
    "status": "legacy"
  }
]$assets$::jsonb) WHERE slug='tradeday';
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/tradeify.svg",
    "format": "svg",
    "source": "https://cdn.prod.website-files.com/679b064a680c614548672a06/6a82f59b2b2b53f7c664d19e_logo-light%20(1).svg",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/tradeify.png",
    "format": "png",
    "source": "https://tradeify.co",
    "kind": "icon",
    "status": "legacy"
  }
]$assets$::jsonb) WHERE slug='tradeify';
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/e8-markets.svg",
    "format": "svg",
    "source": "https://e8markets.com/images/logo.svg",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/e8-markets.png",
    "format": "png",
    "source": "https://e8markets.com",
    "kind": "icon",
    "status": "legacy"
  }
]$assets$::jsonb) WHERE slug='e8-markets';
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/funding-traders.svg",
    "format": "svg",
    "source": "https://fundingtraders.com/assets/img/logo.svg",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/library/funding-traders-icon.png",
    "format": "png",
    "source": "https://fundingtraders.com/assets/fav/apple-touch-icon.png",
    "kind": "icon",
    "status": "official",
    "checked": "2026-12-27"
  }
]$assets$::jsonb) WHERE slug='funding-traders';
UPDATE "PropFirmDirectoryEntry" SET "logoUrl"='/prop-firm-logos/library/funding-traders-icon.png' WHERE slug='funding-traders' AND "logoUrl" IS NULL;
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/goat-funded-trader.webp",
    "format": "webp",
    "source": "https://www.goatfundedtrader.com/images/Brand-Nav-Logo.webp",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/goat-funded-trader.png",
    "format": "png",
    "source": "https://goatfundedtrader.com",
    "kind": "icon",
    "status": "legacy"
  }
]$assets$::jsonb) WHERE slug='goat-funded-trader';
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/fxify.svg",
    "format": "svg",
    "source": "https://fxify.com/",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/fxify.png",
    "format": "png",
    "source": "https://fxify.com",
    "kind": "icon",
    "status": "legacy"
  }
]$assets$::jsonb) WHERE slug='fxify';
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/maven-trading-light.svg",
    "format": "svg",
    "source": "https://maventrading.com/",
    "kind": "light",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/maven-trading.png",
    "format": "png",
    "source": "https://maventrading.com",
    "kind": "icon",
    "status": "legacy"
  }
]$assets$::jsonb) WHERE slug='maven-trading';
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/funded-trading-plus.webp",
    "format": "webp",
    "source": "https://www.fundedtradingplus.com/images/mains/ftp-logo-white-v1.3-wide.webp",
    "kind": "dark",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/library/funded-trading-plus-icon.webp",
    "format": "webp",
    "source": "https://www.fundedtradingplus.com/app-icon.webp",
    "kind": "icon",
    "status": "official",
    "checked": "2026-12-27"
  },
  {
    "path": "/prop-firm-logos/library/funded-trading-plus-light.webp",
    "format": "webp",
    "source": "https://www.fundedtradingplus.com/images/mains/ftp-logo-black-v1.3-wide.webp",
    "kind": "light",
    "status": "official",
    "checked": "2026-12-27"
  }
]$assets$::jsonb) WHERE slug='funded-trading-plus';
UPDATE "PropFirmDirectoryEntry" SET "logoUrl"='/prop-firm-logos/library/funded-trading-plus-icon.webp' WHERE slug='funded-trading-plus' AND "logoUrl" IS NULL;
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/lucid-trading-icon.png",
    "format": "png",
    "source": "https://lucidtrading.com/wp-content/uploads/2025/09/luciddarkmode-2-4.png",
    "kind": "icon",
    "status": "official",
    "checked": "2026-12-27"
  }
]$assets$::jsonb) WHERE slug='lucid-trading';
UPDATE "PropFirmDirectoryEntry" SET "logoUrl"='/prop-firm-logos/library/lucid-trading-icon.png' WHERE slug='lucid-trading' AND "logoUrl" IS NULL;
UPDATE "PropCatalogue" SET brand=jsonb_set(brand,'{assets}',$assets$[
  {
    "path": "/prop-firm-logos/library/take-profit-trader.svg",
    "format": "svg",
    "source": "https://takeprofittrader.com/assets/logo-dark.svg",
    "kind": "icon",
    "status": "official",
    "checked": "2026-12-27"
  }
]$assets$::jsonb) WHERE slug='take-profit-trader';
