-- Reference data only. List fees without coupons, multi-buy or add-ons.
-- Never overwrite a curator's catalogue, a disabled identity or a pinned revision.
DO $expand$
DECLARE
  f jsonb; p jsonb; v jsonb; mid text; pid text; vid text;
  reviewed timestamp := '2027-01-01 18:00:00';
  library jsonb := $library$
[
  {
    "slug": "thinkcapital",
    "companyName": "ThinkCapital",
    "website": "https://www.thinkcapital.com",
    "logoUrl": "/prop-firm-logos/thinkcapital.png",
    "sortOrder": 11,
    "markets": [
      "CFD"
    ],
    "brand": {
      "primary": "#2ed6ad",
      "secondary": "#162235",
      "accent": "#2ed6ad",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "speed",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/thinkcapital.png",
          "source": "https://www.thinkcapital.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Lightning",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://www.thinkcapital.com/lightning/"
        ],
        "sizes": [
          {"size": 5000, "price": 59},
          {"size": 10000, "price": 99},
          {"size": 25000, "price": 199},
          {"size": 50000, "price": 299},
          {"size": 100000, "price": 499}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "daily": "3%",
        "maximum": "6% trailing",
        "basis": "Balance based daily loss",
        "leverage": "1:30",
        "minimum": "3 trading days",
        "period": "Unlimited",
        "split": "80% base",
        "frequency": "14 days",
        "inactivity": "One trade per 30 days",
        "addons": "7-day payout or 90% split options"
      },
      {
        "name": "Dual Step Intraday",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://www.thinkcapital.com/dual-step/"
        ],
        "sizes": [
          {"size": 5000, "price": 59},
          {"size": 10000, "price": 99},
          {"size": 25000, "price": 199},
          {"size": 50000, "price": 299},
          {"size": 100000, "price": 499}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "9%"
          },
          {
            "name": "Phase 2",
            "target": "5%"
          }
        ],
        "daily": "4%",
        "maximum": "7% challenge / 8% funded",
        "basis": "Equity based daily loss",
        "leverage": "Dynamic up to 1:100",
        "minimum": "3 trading days",
        "period": "Unlimited",
        "split": "80% base",
        "frequency": "14 days",
        "inactivity": "One trade per 30 days",
        "addons": "7-day payout or 90% split options"
      },
      {
        "name": "Dual Step Swing",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://www.thinkcapital.com/dual-step/"
        ],
        "sizes": [
          {"size": 5000, "price": 82},
          {"size": 10000, "price": 138},
          {"size": 25000, "price": 278},
          {"size": 50000, "price": 418},
          {"size": 100000, "price": 698}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "9%"
          },
          {
            "name": "Phase 2",
            "target": "5%"
          }
        ],
        "daily": "4%",
        "maximum": "7% challenge / 8% funded",
        "basis": "Balance based daily loss",
        "leverage": "Dynamic up to 1:100",
        "minimum": "3 trading days",
        "period": "Unlimited",
        "split": "80% base",
        "frequency": "14 days",
        "inactivity": "One trade per 30 days",
        "addons": "7-day payout or 90% split options"
      },
      {
        "name": "Nexus",
        "market": "CFD",
        "kind": "Evaluation",
        "sources": [
          "https://www.thinkcapital.com/nexus/"
        ],
        "sizes": [
          {"size": 5000, "price": 39},
          {"size": 10000, "price": 79},
          {"size": 25000, "price": 139},
          {"size": 50000, "price": 199},
          {"size": 100000, "price": 349}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "7%"
          },
          {
            "name": "Phase 2",
            "target": "6%"
          },
          {
            "name": "Phase 3",
            "target": "5%"
          }
        ],
        "daily": "4%",
        "maximum": "8% fixed",
        "basis": "Balance based daily loss",
        "leverage": "1:100",
        "minimum": "3 trading days",
        "period": "Unlimited",
        "split": "80% base",
        "frequency": "14 days",
        "inactivity": "One trade per 30 days",
        "addons": "7-day payout or 90% split options"
      }
    ]
  },
  {
    "slug": "city-traders-imperium",
    "companyName": "City Traders Imperium",
    "website": "https://citytradersimperium.com",
    "logoUrl": "/prop-firm-logos/city-traders-imperium.png",
    "sortOrder": 16,
    "markets": [
      "CFD"
    ],
    "brand": {
      "primary": "#e5bd72",
      "secondary": "#162235",
      "accent": "#e5bd72",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "orbit",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/city-traders-imperium.png",
          "source": "https://citytradersimperium.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "1-Step Challenge",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://citytradersimperium.com"
        ],
        "sizes": [
          {"size": 2500, "price": 29},
          {"size": 5000, "price": 49},
          {"size": 10000, "price": 79},
          {"size": 25000, "price": 159},
          {"size": 50000, "price": 299},
          {"size": 100000, "price": 449}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "8%"
          }
        ],
        "billing": "One-time",
        "daily": "None",
        "maximum": "5%",
        "news": "Allowed",
        "split": "Up to 100%",
        "first": "7 profitable days",
        "minimum": "3 profitable days"
      },
      {
        "name": "2-Step Challenge",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://citytradersimperium.com"
        ],
        "sizes": [
          {"size": 2500, "price": 39},
          {"size": 5000, "price": 59},
          {"size": 10000, "price": 99},
          {"size": 25000, "price": 199},
          {"size": 50000, "price": 329},
          {"size": 100000, "price": 549}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          },
          {
            "name": "Phase 2",
            "target": "5%"
          }
        ],
        "billing": "One-time",
        "daily": "5%",
        "maximum": "10%",
        "news": "Allowed",
        "split": "Up to 100%",
        "first": "7 profitable days",
        "minimum": "3 profitable days"
      },
      {
        "name": "Direct Funding",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://citytradersimperium.com"
        ],
        "sizes": [
          {"size": 5000, "price": 229},
          {"size": 10000, "price": 399},
          {"size": 20000, "price": 999},
          {"size": 40000, "price": 1999},
          {"size": 80000, "price": 3999}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "billing": "One-time",
        "daily": "None",
        "maximum": "6%",
        "news": "Allowed",
        "split": "Up to 100%",
        "first": "5 profitable days",
        "note": "10% scaling target."
      }
    ]
  },
  {
    "slug": "finotive-funding",
    "companyName": "Finotive Funding",
    "website": "https://finotivefunding.com",
    "logoUrl": "/prop-firm-logos/finotive-funding.png",
    "sortOrder": 23,
    "markets": [
      "CFD"
    ],
    "brand": {
      "primary": "#a391fc",
      "secondary": "#162235",
      "accent": "#a391fc",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/finotive-funding.png",
          "source": "https://finotivefunding.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Challenge · One Step",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://finotivefunding.com"
        ],
        "sizes": [
          {"size": 2500, "price": 40},
          {"size": 5000, "price": 70},
          {"size": 10000, "price": 110},
          {"size": 25000, "price": 250},
          {"size": 50000, "price": 450},
          {"size": 100000, "price": 650},
          {"size": 200000, "price": 1160}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "daily": "4%",
        "maximum": "7.5%",
        "minimum": "3 profitable days",
        "split": "80%",
        "frequency": "7 days",
        "note": "Base configuration. Review strike rules and instrument risk limits before purchase."
      },
      {
        "name": "Challenge · Two Step",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://finotivefunding.com"
        ],
        "sizes": [
          {"size": 2500, "price": 30},
          {"size": 5000, "price": 55},
          {"size": 10000, "price": 100},
          {"size": 25000, "price": 225},
          {"size": 50000, "price": 440},
          {"size": 100000, "price": 595},
          {"size": 200000, "price": 995}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "7.5%"
          },
          {
            "name": "Phase 2",
            "target": "5%"
          }
        ],
        "daily": "4.5%",
        "maximum": "9%",
        "minimum": "2 profitable days",
        "split": "80%",
        "frequency": "7 days",
        "note": "Base configuration. Review strike rules and instrument risk limits before purchase."
      },
      {
        "name": "Instant Funding · Standard",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://finotivefunding.com"
        ],
        "sizes": [
          {"size": 2500, "price": 150},
          {"size": 5000, "price": 275},
          {"size": 10000, "price": 500},
          {"size": 25000, "price": 1100},
          {"size": 50000, "price": 1900},
          {"size": 100000, "price": 3275}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "daily": "3.5%",
        "maximum": "7%",
        "minimum": "0 profitable days",
        "split": "75%",
        "frequency": "7 days",
        "note": "Base configuration. Review strike rules and instrument risk limits before purchase."
      },
      {
        "name": "Instant Funding · Lite",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://finotivefunding.com"
        ],
        "sizes": [
          {"size": 2500, "price": 75},
          {"size": 5000, "price": 139},
          {"size": 10000, "price": 250},
          {"size": 25000, "price": 550},
          {"size": 50000, "price": 950},
          {"size": 100000, "price": 1639}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "daily": "3%",
        "maximum": "6%",
        "minimum": "5 profitable days",
        "split": "70%",
        "frequency": "14 days",
        "note": "Base configuration. Review strike rules and instrument risk limits before purchase."
      },
      {
        "name": "Pro · One Step",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://finotivefunding.com"
        ],
        "sizes": [
          {"size": 50000, "price": 514},
          {"size": 100000, "price": 914},
          {"size": 200000, "price": 1799}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "daily": "4%",
        "maximum": "8%",
        "minimum": "3 profitable days",
        "split": "80%",
        "frequency": "7 days",
        "note": "Base configuration. Review strike rules and instrument risk limits before purchase."
      },
      {
        "name": "Pro · Two Step",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://finotivefunding.com"
        ],
        "sizes": [
          {"size": 50000, "price": 469},
          {"size": 100000, "price": 744},
          {"size": 200000, "price": 1484}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "7.5%"
          },
          {
            "name": "Phase 2",
            "target": "5%"
          }
        ],
        "daily": "5%",
        "maximum": "10%",
        "minimum": "2 profitable days",
        "split": "80%",
        "frequency": "7 days",
        "note": "Base configuration. Review strike rules and instrument risk limits before purchase."
      }
    ]
  },
  {
    "slug": "instant-funding",
    "companyName": "Instant Funding",
    "website": "https://instantfunding.com",
    "logoUrl": "/prop-firm-logos/instant-funding.png",
    "sortOrder": 18,
    "markets": [
      "CFD"
    ],
    "brand": {
      "primary": "#58b5fe",
      "secondary": "#162235",
      "accent": "#58b5fe",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "speed",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/instant-funding.png",
          "source": "https://instantfunding.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Instant Funding PRO",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://instantfunding.com"
        ],
        "sizes": [
          {"size": 625, "price": 44},
          {"size": 1250, "price": 84},
          {"size": 2500, "price": 129},
          {"size": 5000, "price": 239},
          {"size": 10000, "price": 459},
          {"size": 20000, "price": 899},
          {"size": 40000, "price": 1849},
          {"size": 80000, "price": 3699},
          {"size": 120000, "price": 5499}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "cTrader, MatchTrader, MetaTrader 5",
        "consistency": "None",
        "daily": "None"
      },
      {
        "name": "Instant Funding Lite",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://instantfunding.com"
        ],
        "sizes": [
          {"size": 1250, "price": 67},
          {"size": 2500, "price": 103},
          {"size": 5000, "price": 191},
          {"size": 10000, "price": 367},
          {"size": 20000, "price": 719},
          {"size": 40000, "price": 1479},
          {"size": 80000, "price": 2959}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "cTrader, MatchTrader, MetaTrader 5",
        "consistency": "None",
        "daily": "4%"
      },
      {
        "name": "IF Micro Lite",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://instantfunding.com"
        ],
        "sizes": [
          {"size": 5000, "price": 82},
          {"size": 10000, "price": 115},
          {"size": 25000, "price": 248},
          {"size": 50000, "price": 398},
          {"size": 100000, "price": 798}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "cTrader, MatchTrader, MetaTrader 5",
        "method": "Smart Drawdown"
      },
      {
        "name": "IF Micro PRO",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://instantfunding.com"
        ],
        "sizes": [
          {"size": 5000, "price": 91},
          {"size": 10000, "price": 153},
          {"size": 25000, "price": 307},
          {"size": 50000, "price": 614},
          {"size": 100000, "price": 1076},
          {"size": 200000, "price": 1199},
          {"size": 300000, "price": 1659}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "cTrader, MatchTrader, MetaTrader 5",
        "news": "Included",
        "weekend": "Allowed",
        "frequency": "On demand"
      },
      {
        "name": "One-Phase PRO",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://instantfunding.com"
        ],
        "sizes": [
          {"size": 5000, "price": 44},
          {"size": 10000, "price": 159},
          {"size": 25000, "price": 256},
          {"size": 50000, "price": 530},
          {"size": 100000, "price": 933},
          {"size": 200000, "price": 1379}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "platforms": "cTrader, MatchTrader, MetaTrader 5",
        "consistency": "40% best day",
        "frequency": "On demand"
      },
      {
        "name": "One-Phase Lite",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://instantfunding.com"
        ],
        "sizes": [
          {"size": 5000, "price": 57},
          {"size": 10000, "price": 100},
          {"size": 25000, "price": 185},
          {"size": 50000, "price": 284},
          {"size": 100000, "price": 500}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "platforms": "cTrader, MatchTrader, MetaTrader 5",
        "consistency": "None"
      },
      {
        "name": "Two-Phase",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://instantfunding.com"
        ],
        "sizes": [
          {"size": 100000, "price": 2900},
          {"size": 200000, "price": 4600},
          {"size": 400000, "price": 5300},
          {"size": 1000000, "price": 9600},
          {"size": 2000000, "price": 18500}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          },
          {
            "name": "Phase 2",
            "target": null
          }
        ],
        "platforms": "MetaTrader 5",
        "method": "Static",
        "frequency": "On demand"
      },
      {
        "name": "IF Evolve",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://instantfunding.com"
        ],
        "sizes": [
          {"size": 10000, "price": 49},
          {"size": 25000, "price": 69},
          {"size": 50000, "price": 99}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "6%"
          }
        ],
        "platforms": "cTrader, MatchTrader, MetaTrader 5",
        "daily": "None",
        "maximum": "4% of starting balance",
        "news": "Allowed"
      }
    ]
  },
  {
    "slug": "for-traders",
    "companyName": "For Traders",
    "website": "https://fortraders.com",
    "logoUrl": "/prop-firm-logos/for-traders.png",
    "sortOrder": 14,
    "markets": [
      "CFD"
    ],
    "brand": {
      "primary": "#71e5ca",
      "secondary": "#162235",
      "accent": "#71e5ca",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "orbit",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/for-traders.png",
          "source": "https://fortraders.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Fast Challenge — Forex",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://fortraders.com/challenges"
        ],
        "sizes": [
          {"size": 6000, "price": 36.0},
          {"size": 15000, "price": 74.0},
          {"size": 25000, "price": 134.0},
          {"size": 50000, "price": 186.0},
          {"size": 100000, "price": 351.0}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "note": "Forex list price. Check the selected configuration for targets and limits."
      },
      {
        "name": "Fast Static Challenge — Forex",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://fortraders.com/challenges"
        ],
        "sizes": [
          {"size": 6000, "price": 51.0},
          {"size": 15000, "price": 104.0},
          {"size": 25000, "price": 171.0},
          {"size": 50000, "price": 291.0},
          {"size": 100000, "price": 479.0}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "note": "Forex list price. Check the selected configuration for targets and limits."
      },
      {
        "name": "Classic Challenge — Forex",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://fortraders.com/challenges"
        ],
        "sizes": [
          {"size": 6000, "price": 50.0},
          {"size": 15000, "price": 87.0},
          {"size": 25000, "price": 164.0},
          {"size": 50000, "price": 269.0},
          {"size": 100000, "price": 449.0}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          },
          {
            "name": "Phase 2",
            "target": null
          }
        ],
        "note": "Forex list price. Check the selected configuration for targets and limits."
      }
    ]
  },
  {
    "slug": "aquafunded",
    "companyName": "AquaFunded",
    "website": "https://aquafunded.com",
    "logoUrl": "/prop-firm-logos/aquafunded.png",
    "sortOrder": 20,
    "markets": [
      "CFD"
    ],
    "brand": {
      "primary": "#63c1f7",
      "secondary": "#162235",
      "accent": "#63c1f7",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/aquafunded.png",
          "source": "https://aquafunded.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Pro Instant",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://www.aquafunded.com/"
        ],
        "sizes": [
          {"size": 100000, "price": 560}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "billing": "One-time",
        "daily": "3%",
        "maximum": "6%",
        "minimum": "5 trading days",
        "split": "90%",
        "frequency": "Bi-weekly",
        "consistency": "20%",
        "leverage": "1:50"
      }
    ]
  },
  {
    "slug": "lark-funding",
    "companyName": "Lark Funding",
    "website": "https://larkfunding.com",
    "logoUrl": "/prop-firm-logos/lark-funding.png",
    "sortOrder": 22,
    "markets": [
      "CFD"
    ],
    "brand": {
      "primary": "#ffa962",
      "secondary": "#162235",
      "accent": "#ffa962",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "speed",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/lark-funding.png",
          "source": "https://larkfunding.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Lark Beta",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://larkfunding.com"
        ],
        "sizes": [
          {"size": 100000, "price": 329}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "9%"
          }
        ],
        "maximum": "4%"
      },
      {
        "name": "Instant",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://larkfunding.com"
        ],
        "sizes": [
          {"size": 1000, "price": 29}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ]
      }
    ]
  },
  {
    "slug": "blueberry-funded",
    "companyName": "Blueberry Funded",
    "website": "https://blueberryfunded.com",
    "logoUrl": "/prop-firm-logos/blueberry-funded.png",
    "sortOrder": 41,
    "markets": [
      "CFD",
      "FUTURES"
    ],
    "brand": {
      "primary": "#759eff",
      "secondary": "#162235",
      "accent": "#759eff",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "orbit",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/blueberry-funded.png",
          "source": "https://blueberryfunded.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Flex 1 Step",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 5000, "price": 105},
          {"size": 10000, "price": 155},
          {"size": 25000, "price": 330},
          {"size": 50000, "price": 490},
          {"size": 100000, "price": 835},
          {"size": 200000, "price": 1600}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "12%"
          }
        ],
        "billing": "One-time",
        "maximum": "12%",
        "daily": "3%",
        "minimum": "None",
        "split": "85%",
        "consistency": "None"
      },
      {
        "name": "Prime 2-Step Elite",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 2500, "price": 37},
          {"size": 5000, "price": 69},
          {"size": 10000, "price": 112},
          {"size": 25000, "price": 206},
          {"size": 50000, "price": 434},
          {"size": 100000, "price": 893}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "8%"
          },
          {
            "name": "Phase 2",
            "target": "6%"
          }
        ],
        "billing": "One-time",
        "maximum": "10%",
        "daily": "4%",
        "minimum": "3 per phase",
        "split": "80%",
        "consistency": "None"
      },
      {
        "name": "1-Step",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 5000, "price": 44},
          {"size": 10000, "price": 82.5},
          {"size": 25000, "price": 202},
          {"size": 50000, "price": 340},
          {"size": 100000, "price": 605},
          {"size": 200000, "price": 1210}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "billing": "One-time",
        "maximum": "6%",
        "daily": "4%",
        "minimum": "3 per phase",
        "split": "80%"
      },
      {
        "name": "Instant Elite",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 2500, "price": 100},
          {"size": 5000, "price": 200},
          {"size": 10000, "price": 400},
          {"size": 25000, "price": 800},
          {"size": 50000, "price": 1500}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "billing": "One-time",
        "maximum": "10%",
        "daily": "None",
        "minimum": "5 days",
        "split": "80%",
        "consistency": "None"
      },
      {
        "name": "Instant Lite",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 1250, "price": 42.5},
          {"size": 2500, "price": 58.5},
          {"size": 5000, "price": 85.5},
          {"size": 10000, "price": 125},
          {"size": 25000, "price": 314},
          {"size": 50000, "price": 404},
          {"size": 100000, "price": 707}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "billing": "One-time",
        "maximum": "4%",
        "daily": "2%",
        "minimum": "None",
        "split": "80%",
        "consistency": "15%"
      },
      {
        "name": "Synthetic Instant",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 2500, "price": 47},
          {"size": 5000, "price": 95},
          {"size": 10000, "price": 175},
          {"size": 25000, "price": 308},
          {"size": 50000, "price": 640},
          {"size": 100000, "price": 1000}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "billing": "One-time",
        "maximum": "10%",
        "daily": "3%",
        "minimum": "5 days with at least 0.5% each",
        "split": "80%",
        "consistency": "25% funded only",
        "note": "Synthetic indices."
      },
      {
        "name": "Synthetic Instant Core",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 2500, "price": 29},
          {"size": 5000, "price": 59},
          {"size": 10000, "price": 114},
          {"size": 20000, "price": 164},
          {"size": 30000, "price": 234},
          {"size": 50000, "price": 414},
          {"size": 100000, "price": 649}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "billing": "One-time",
        "maximum": "6% trailing, locks at initial balance",
        "daily": "3%",
        "minimum": "5 active days per payout cycle",
        "split": "60%",
        "consistency": "15%",
        "note": "Synthetic indices. Maximum risk per trade idea: 1% of initial balance."
      },
      {
        "name": "Synthetic 1-Step",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 2500, "price": 39},
          {"size": 5000, "price": 71},
          {"size": 10000, "price": 143},
          {"size": 25000, "price": 246},
          {"size": 50000, "price": 520},
          {"size": 100000, "price": 800}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "8%"
          }
        ],
        "billing": "One-time",
        "maximum": "8%",
        "daily": "4%",
        "minimum": "5 days with at least 0.5% each",
        "split": "80%",
        "consistency": "25% funded only",
        "note": "Synthetic indices."
      },
      {
        "name": "Synthetic 2-Step",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 2500, "price": 34},
          {"size": 5000, "price": 62},
          {"size": 10000, "price": 125},
          {"size": 25000, "price": 216},
          {"size": 50000, "price": 455},
          {"size": 100000, "price": 700}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          },
          {
            "name": "Phase 2",
            "target": "5%"
          }
        ],
        "billing": "One-time",
        "maximum": "10%",
        "daily": "4%",
        "minimum": "3 days with at least 0.5% each",
        "split": "80%",
        "consistency": "25% funded only",
        "note": "Synthetic indices."
      },
      {
        "name": "Synthetic Starter",
        "market": "CFD",
        "kind": "Evaluation",
        "sources": [
          "https://blueberryfunded.com"
        ],
        "sizes": [
          {"size": 2500, "price": 19},
          {"size": 5000, "price": 25},
          {"size": 10000, "price": 39},
          {"size": 20000, "price": 49},
          {"size": 30000, "price": 69},
          {"size": 50000, "price": 129},
          {"size": 100000, "price": 199}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "8%"
          },
          {
            "name": "Phase 2",
            "target": "5%"
          },
          {
            "name": "Phase 3",
            "target": "5%"
          }
        ],
        "billing": "One-time",
        "maximum": "8% static",
        "daily": "4%",
        "minimum": "3 days",
        "split": "80%",
        "consistency": "25% funded only",
        "note": "Synthetic indices."
      },
      {
        "name": "Ascent",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://blueberryfutures.com/"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 139,
            "maximum": "$1,000",
            "contracts": "1 mini / 10 micro",
            "addons": "Reset $47.04. No activation fee.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 245,
            "maximum": "$2,000",
            "contracts": "2 mini / 20 micro",
            "addons": "Reset $125.00. No activation fee.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 368,
            "maximum": "$3,000",
            "contracts": "6 mini / 60 micro",
            "addons": "Reset $188.70. No activation fee.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 607,
            "maximum": "$4,500",
            "contracts": "9 mini / 90 micro",
            "addons": "Reset $310.00. No activation fee.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$10,000"
              }
            ]
          }
        ],
        "billing": "Monthly",
        "period": "30 days",
        "method": "End of day",
        "minimum": "2 days",
        "split": "90%"
      },
      {
        "name": "Accelerated",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://blueberryfutures.com/"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 110.4,
            "maximum": "$1,000",
            "contracts": "1 mini / 10 micro",
            "addons": "Reset $41.40. No activation fee.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 184,
            "maximum": "$2,000",
            "contracts": "2 mini / 20 micro",
            "addons": "Reset $79.00. No activation fee.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 276,
            "maximum": "$3,000",
            "contracts": "6 mini / 60 micro",
            "addons": "Reset $118.00. No activation fee.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 454,
            "maximum": "$4,500",
            "contracts": "9 mini / 90 micro",
            "addons": "Reset $194.00. No activation fee.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$10,000"
              }
            ]
          }
        ],
        "billing": "Monthly",
        "period": "30 days",
        "method": "Trailing",
        "minimum": "1 day",
        "split": "90%"
      }
    ]
  },
  {
    "slug": "top-one-trader",
    "companyName": "Top One Trader",
    "website": "https://toponetrader.com",
    "logoUrl": "/prop-firm-logos/top-one-trader.png",
    "sortOrder": 31,
    "markets": [
      "FUTURES",
      "CFD"
    ],
    "brand": {
      "primary": "#c990f4",
      "secondary": "#162235",
      "accent": "#c990f4",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/top-one-trader.png",
          "source": "https://toponetrader.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "One-Step Flash",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://www.toponetrader.com/"
        ],
        "sizes": [
          {"size": 5000, "price": 64},
          {"size": 10000, "price": 107},
          {"size": 25000, "price": 215},
          {"size": 50000, "price": 286},
          {"size": 100000, "price": 575},
          {"size": 200000, "price": 1079}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "platforms": "MetaTrader 5, MatchTrader, TradeLocker",
        "daily": "4%",
        "maximum": "7% trailing",
        "minimum": "3 profitable days",
        "consistency": "None",
        "leverage": "Up to 10:1",
        "split": "Up to 90%"
      },
      {
        "name": "Two-Step Pro",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://www.toponetrader.com/"
        ],
        "sizes": [
          {"size": 5000, "price": 69},
          {"size": 10000, "price": 162},
          {"size": 25000, "price": 209},
          {"size": 50000, "price": 435},
          {"size": 100000, "price": 541},
          {"size": 150000, "price": 863},
          {"size": 300000, "price": 1398}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "8%"
          },
          {
            "name": "Phase 2",
            "target": "5%"
          }
        ],
        "platforms": "MetaTrader 5, MatchTrader, TradeLocker",
        "daily": "4%",
        "maximum": "9%",
        "leverage": "Up to 1:100",
        "consistency": "None",
        "frequency": "Weekly available",
        "split": "Up to 100%"
      },
      {
        "name": "Instant Prime",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://www.toponetrader.com/"
        ],
        "sizes": [
          {"size": 5000, "price": 94},
          {"size": 10000, "price": 223},
          {"size": 25000, "price": 296},
          {"size": 50000, "price": 410},
          {"size": 100000, "price": 798},
          {"size": 200000, "price": 1776}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "MetaTrader 5, MatchTrader, TradeLocker",
        "daily": "2.5%",
        "maximum": "5% trailing",
        "leverage": "Up to 50:1",
        "split": "Up to 100%",
        "note": "Equity Stability Score requirement: 20%."
      },
      {
        "name": "Instant Funding",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://www.toponetrader.com/"
        ],
        "sizes": [
          {"size": 5000, "price": 135},
          {"size": 10000, "price": 226},
          {"size": 25000, "price": 423},
          {"size": 50000, "price": 586},
          {"size": 100000, "price": 1142},
          {"size": 200000, "price": 2537}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "MetaTrader 5, MatchTrader, TradeLocker",
        "daily": "3%",
        "maximum": "6% trailing",
        "leverage": "Up to 50:1",
        "split": "Up to 90%",
        "consistency": "15%"
      },
      {
        "name": "Magnum",
        "market": "CFD",
        "kind": "Instant",
        "sources": [
          "https://www.toponetrader.com/"
        ],
        "sizes": [
          {"size": 500000, "price": 3495},
          {"size": 1000000, "price": 5995}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "MetaTrader 5, MatchTrader, TradeLocker",
        "daily": "2%",
        "maximum": "4% trailing",
        "leverage": "Up to 50:1",
        "split": "Up to 90%"
      }
    ]
  },
  {
    "slug": "oneup-trader",
    "companyName": "OneUp Trader",
    "website": "https://oneuptrader.com",
    "logoUrl": "/prop-firm-logos/oneup-trader.png",
    "sortOrder": 30,
    "markets": [
      "FUTURES"
    ],
    "brand": {
      "primary": "#f2bb61",
      "secondary": "#162235",
      "accent": "#f2bb61",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "speed",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/oneup-trader.png",
          "source": "https://oneuptrader.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Evaluation",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://www.oneuptrader.com/"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 65,
            "contracts": "3",
            "maximum": "$1,500 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 75,
            "contracts": "6",
            "maximum": "$2,500 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 150,
            "contracts": "12",
            "maximum": "$3,500 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 175,
            "contracts": "15",
            "maximum": "$5,000 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          },
          {
            "size": 250000,
            "price": 325,
            "contracts": "25",
            "maximum": "$5,500 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$15,000"
              }
            ]
          }
        ],
        "billing": "Monthly",
        "daily": "None",
        "split": "90% after first $10,000 kept in full",
        "minimum": "10 trading days",
        "platforms": "NinjaTrader licence included"
      },
      {
        "name": "Pro Evaluation",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://www.oneuptrader.com/"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 100,
            "contracts": "3",
            "maximum": "$1,500 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 115,
            "contracts": "6",
            "maximum": "$2,500 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 225,
            "contracts": "12",
            "maximum": "$3,500 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 265,
            "contracts": "15",
            "maximum": "$5,000 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          },
          {
            "size": 250000,
            "price": 490,
            "contracts": "25",
            "maximum": "$5,500 trailing",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$15,000"
              }
            ]
          }
        ],
        "billing": "Monthly",
        "daily": "None",
        "split": "90% after first $10,000 kept in full",
        "minimum": "5 trading days",
        "platforms": "NinjaTrader licence included"
      }
    ]
  },
  {
    "slug": "uprofit-trader",
    "companyName": "UProfit Trader",
    "website": "https://uprofittrader.com",
    "logoUrl": "/prop-firm-logos/uprofit-trader.png",
    "sortOrder": 33,
    "markets": [
      "FUTURES"
    ],
    "brand": {
      "primary": "#5fdabc",
      "secondary": "#162235",
      "accent": "#5fdabc",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "orbit",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/uprofit-trader.png",
          "source": "https://uprofittrader.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Day Soft",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://uprofit.com/"
        ],
        "sizes": [
          {
            "size": 10000,
            "price": 49,
            "maximum": "$400",
            "daily": "$220",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$800"
              }
            ]
          },
          {
            "size": 50000,
            "price": 130,
            "maximum": "$2,000",
            "daily": "$1,100",
            "contracts": "3",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 193,
            "maximum": "$3,000",
            "daily": "$2,200",
            "contracts": "6",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 327,
            "maximum": "$4,500",
            "daily": "$3,000",
            "contracts": "9",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "billing": "Monthly",
        "consistency": "50%"
      },
      {
        "name": "Day Flex",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://uprofit.com/"
        ],
        "sizes": [
          {
            "size": 10000,
            "price": 65,
            "maximum": "$400",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$800"
              }
            ]
          },
          {
            "size": 50000,
            "price": 147,
            "maximum": "$2,000",
            "contracts": "3",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 227,
            "maximum": "$3,000",
            "contracts": "6",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 377,
            "maximum": "$4,500",
            "contracts": "9",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "billing": "Monthly",
        "consistency": "50%"
      }
    ]
  },
  {
    "slug": "daytraders",
    "companyName": "DayTraders",
    "website": "https://daytraders.com",
    "logoUrl": "/prop-firm-logos/daytraders.png",
    "sortOrder": 35,
    "markets": [
      "FUTURES"
    ],
    "brand": {
      "primary": "#f49a64",
      "secondary": "#162235",
      "accent": "#f49a64",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/daytraders.png",
          "source": "https://daytraders.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Spark · ArcTrader",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 15,
            "contracts": "6",
            "daily": "$400",
            "maximum": "$600",
            "note": "Single account. Initial floor $24,400. Minimum daily amount $100.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 20,
            "contracts": "10",
            "daily": "$500",
            "maximum": "$800",
            "note": "Single account. Initial floor $49,200. Minimum daily amount $200.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 25,
            "contracts": "24",
            "daily": "$600",
            "maximum": "$1,000",
            "note": "Single account. Initial floor $149,000. Minimum daily amount $300.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$8,500"
              }
            ]
          }
        ],
        "platforms": "ArcTrader",
        "method": "EOD",
        "addons": "+ $5 activation fee each"
      },
      {
        "name": "Static · ArcTrader",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 50,
            "contracts": "4",
            "maximum": "$750",
            "note": "Single account. Initial floor $24,250. Minimum daily amount $100.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$2,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 60,
            "contracts": "6",
            "maximum": "$1,000",
            "note": "Single account. Initial floor $49,000. Minimum daily amount $200.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,750"
              }
            ]
          },
          {
            "size": 150000,
            "price": 95,
            "contracts": "8",
            "maximum": "$1,750",
            "note": "Single account. Initial floor $148,250. Minimum daily amount $300.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,750"
              }
            ]
          }
        ],
        "platforms": "ArcTrader",
        "daily": "NONE",
        "method": "STATIC",
        "addons": "+ $5 activation fee each"
      },
      {
        "name": "Static · Rithmic",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 55,
            "contracts": "4",
            "maximum": "$750",
            "note": "Single account. Initial floor $24,250. Minimum daily amount $100.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$2,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 65,
            "contracts": "6",
            "maximum": "$1,000",
            "note": "Single account. Initial floor $49,000. Minimum daily amount $200.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,750"
              }
            ]
          },
          {
            "size": 150000,
            "price": 100,
            "contracts": "8",
            "maximum": "$1,750",
            "note": "Single account. Initial floor $148,250. Minimum daily amount $300.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,750"
              }
            ]
          }
        ],
        "platforms": "Rithmic",
        "daily": "NONE",
        "method": "STATIC",
        "addons": "+ $5 activation fee each"
      },
      {
        "name": "Trail · ArcTrader",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 65,
            "contracts": "6",
            "maximum": "$1,250",
            "note": "Single account. Initial floor $23,750. Minimum daily amount $100.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 75,
            "contracts": "10",
            "maximum": "$2,500",
            "note": "Single account. Initial floor $47,500. Minimum daily amount $200.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 105,
            "contracts": "24",
            "maximum": "$4,500",
            "note": "Single account. Initial floor $145,500. Minimum daily amount $300.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$8,500"
              }
            ]
          },
          {
            "size": 300000,
            "price": 135,
            "contracts": "40",
            "maximum": "$7,000",
            "note": "Single account. Initial floor $293,000. Minimum daily amount $400.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$15,000"
              }
            ]
          }
        ],
        "platforms": "ArcTrader",
        "daily": "NONE",
        "method": "TRAIL",
        "addons": "+ $5 activation fee each"
      },
      {
        "name": "Trail · Rithmic",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 70,
            "contracts": "6",
            "maximum": "$1,250",
            "note": "Single account. Initial floor $23,750. Minimum daily amount $100.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 80,
            "contracts": "10",
            "maximum": "$2,500",
            "note": "Single account. Initial floor $47,500. Minimum daily amount $200.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 110,
            "contracts": "24",
            "maximum": "$4,500",
            "note": "Single account. Initial floor $145,500. Minimum daily amount $300.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$8,500"
              }
            ]
          },
          {
            "size": 300000,
            "price": 140,
            "contracts": "40",
            "maximum": "$7,000",
            "note": "Single account. Initial floor $293,000. Minimum daily amount $400.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$15,000"
              }
            ]
          }
        ],
        "platforms": "Rithmic",
        "daily": "NONE",
        "method": "TRAIL",
        "addons": "+ $5 activation fee each"
      },
      {
        "name": "EOD · ArcTrader",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 75,
            "contracts": "6",
            "daily": "$800",
            "maximum": "$1,000",
            "note": "Single account. Initial floor $24,000. Minimum daily amount $100.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 110,
            "contracts": "10",
            "daily": "$1,250",
            "maximum": "$2,000",
            "note": "Single account. Initial floor $48,000. Minimum daily amount $200.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 220,
            "contracts": "24",
            "daily": "$2,000",
            "maximum": "$4,000",
            "note": "Single account. Initial floor $146,000. Minimum daily amount $300.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$8,500"
              }
            ]
          },
          {
            "size": 300000,
            "price": 395,
            "contracts": "40",
            "daily": "$3,250",
            "maximum": "$6,500",
            "note": "Single account. Initial floor $293,500. Minimum daily amount $400.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$15,000"
              }
            ]
          }
        ],
        "platforms": "ArcTrader",
        "method": "EOD",
        "addons": "+ $5 activation fee each"
      },
      {
        "name": "EOD · Rithmic",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 80,
            "contracts": "6",
            "daily": "$800",
            "maximum": "$1,000",
            "note": "Single account. Initial floor $24,000. Minimum daily amount $100.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ]
          },
          {
            "size": 50000,
            "price": 115,
            "contracts": "10",
            "daily": "$1,250",
            "maximum": "$2,000",
            "note": "Single account. Initial floor $48,000. Minimum daily amount $200.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 225,
            "contracts": "24",
            "daily": "$2,000",
            "maximum": "$4,000",
            "note": "Single account. Initial floor $146,000. Minimum daily amount $300.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$8,500"
              }
            ]
          },
          {
            "size": 300000,
            "price": 400,
            "contracts": "40",
            "daily": "$3,250",
            "maximum": "$6,500",
            "note": "Single account. Initial floor $293,500. Minimum daily amount $400.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$15,000"
              }
            ]
          }
        ],
        "platforms": "Rithmic",
        "method": "EOD",
        "addons": "+ $5 activation fee each"
      },
      {
        "name": "Instant · ArcTrader",
        "market": "FUTURES",
        "kind": "Instant",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {"size": 25000, "price": 217, "contracts": "2", "daily": "NONE", "maximum": "$1,000", "note": "Single account. Initial floor $24,000. Minimum daily amount $100."},
          {"size": 50000, "price": 337, "contracts": "10", "daily": "$1,250", "maximum": "$2,500", "note": "Single account. Initial floor $47,500. Minimum daily amount $200."},
          {"size": 150000, "price": 490, "contracts": "24", "daily": "$3,750", "maximum": "$6,000", "note": "Single account. Initial floor $144,000. Minimum daily amount $300."}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "ArcTrader",
        "method": "EOD",
        "addons": "Market data included",
        "first": "10 qualifying days"
      },
      {
        "name": "Instant · Rithmic",
        "market": "FUTURES",
        "kind": "Instant",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {"size": 25000, "price": 222, "contracts": "2", "daily": "NONE", "maximum": "$1,000", "note": "Single account. Initial floor $24,000. Minimum daily amount $100."},
          {"size": 50000, "price": 342, "contracts": "10", "daily": "$1,250", "maximum": "$2,500", "note": "Single account. Initial floor $47,500. Minimum daily amount $200."},
          {"size": 150000, "price": 495, "contracts": "24", "daily": "$3,750", "maximum": "$6,000", "note": "Single account. Initial floor $144,000. Minimum daily amount $300."}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "Rithmic",
        "method": "EOD",
        "addons": "Market data included",
        "first": "10 qualifying days"
      },
      {
        "name": "Live · ArcTrader",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 174,
            "contracts": "2",
            "daily": "$1,000",
            "maximum": "$2,000",
            "note": "Single account. Initial floor $48,000. Minimum daily amount $200.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 314,
            "contracts": "3",
            "daily": "$1,750",
            "maximum": "$4,500",
            "note": "Single account. Initial floor $145,500. Minimum daily amount $300.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$8,500"
              }
            ]
          },
          {
            "size": 300000,
            "price": 444,
            "contracts": "4",
            "daily": "$3,250",
            "maximum": "$7,000",
            "note": "Single account. Initial floor $293,000. Minimum daily amount $400.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$15,000"
              }
            ]
          }
        ],
        "platforms": "ArcTrader",
        "method": "TRAIL",
        "addons": "Market data included",
        "split": "80%"
      },
      {
        "name": "Live · Rithmic",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://daytraders.com"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 179,
            "contracts": "2",
            "daily": "$1,000",
            "maximum": "$2,000",
            "note": "Single account. Initial floor $48,000. Minimum daily amount $200.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 319,
            "contracts": "3",
            "daily": "$1,750",
            "maximum": "$4,500",
            "note": "Single account. Initial floor $145,500. Minimum daily amount $300.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$8,500"
              }
            ]
          },
          {
            "size": 300000,
            "price": 449,
            "contracts": "4",
            "daily": "$3,250",
            "maximum": "$7,000",
            "note": "Single account. Initial floor $293,000. Minimum daily amount $400.",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$15,000"
              }
            ]
          }
        ],
        "platforms": "Rithmic",
        "method": "TRAIL",
        "addons": "Market data included",
        "split": "80%"
      }
    ]
  },
  {
    "slug": "funderpro-futures",
    "companyName": "FunderPro Futures",
    "website": "https://funderprofutures.com",
    "logoUrl": "/prop-firm-logos/funderpro-futures.png",
    "sortOrder": 37,
    "markets": [
      "FUTURES"
    ],
    "brand": {
      "primary": "#6cbdfd",
      "secondary": "#162235",
      "accent": "#6cbdfd",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "speed",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/funderpro-futures.png",
          "source": "https://funderprofutures.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Futures Challenge",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://funderprofutures.com"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 79,
            "daily": "$1,000 funded pause",
            "maximum": "$2,000",
            "contracts": "5 standard / 50 micros",
            "addons": "Reset $69",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 149,
            "daily": "$2,000 funded pause",
            "maximum": "$3,000",
            "contracts": "10 standard / 100 micros",
            "addons": "Reset $129",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 219,
            "daily": "$3,000 funded pause",
            "maximum": "$4,500",
            "contracts": "15 standard / 150 micros",
            "addons": "Reset $189",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "billing": "Monthly",
        "period": "Unlimited",
        "method": "Trailing end-of-day balance, capped at initial balance",
        "split": "80%",
        "note": "The comparison table and tooltips disagree on activation and consistency. Confirm before purchase."
      }
    ]
  },
  {
    "slug": "the-trading-pit",
    "companyName": "The Trading Pit",
    "website": "https://thetradingpit.com",
    "logoUrl": "/prop-firm-logos/the-trading-pit.png",
    "sortOrder": 40,
    "markets": [
      "CFD",
      "FUTURES"
    ],
    "brand": {
      "primary": "#a496ed",
      "secondary": "#162235",
      "accent": "#a496ed",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "orbit",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/the-trading-pit.png",
          "source": "https://thetradingpit.com",
          "format": "png",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Futures Prime",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://www.thetradingpit.com/futures"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 99,
            "daily": "$1,000 challenge pause",
            "maximum": "$2,000",
            "contracts": "5 standard / 50 micros",
            "addons": "Reset $79",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 189,
            "daily": "$2,000 challenge pause",
            "maximum": "$3,000",
            "contracts": "10 standard / 100 micros",
            "addons": "Reset $149",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 289,
            "daily": "$3,000 challenge pause",
            "maximum": "$4,500",
            "contracts": "15 standard / 150 micros",
            "addons": "Reset $229",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "billing": "One-time",
        "period": "30 days",
        "method": "Trailing end-of-day balance, capped at initial balance",
        "split": "80%",
        "note": "Confirm activation fee before purchase."
      },
      {
        "name": "Futures Instant",
        "market": "FUTURES",
        "kind": "Instant",
        "sources": [
          "https://www.thetradingpit.com/futures"
        ],
        "sizes": [
          {"size": 50000, "price": 499, "contracts": "4 standard / 40 micros", "maximum": "$2,000", "daily": "Dynamic pause starting at $1,200"},
          {"size": 100000, "price": 699, "contracts": "8 standard / 80 micros", "maximum": "$3,500", "daily": "Dynamic pause starting at $2,200"}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "billing": "One-time",
        "method": "Trailing end-of-day balance, capped at initial balance",
        "split": "90%",
        "consistency": "20%"
      }
    ]
  },
  {
    "slug": "blue-guardian-futures",
    "companyName": "Blue Guardian Futures",
    "website": "https://blueguardianfutures.com",
    "logoUrl": "/prop-firm-logos/blue-guardian-futures.jpg",
    "sortOrder": 32,
    "markets": [
      "FUTURES"
    ],
    "brand": {
      "primary": "#76daa7",
      "secondary": "#162235",
      "accent": "#76daa7",
      "surface": "#0d1420",
      "text": "#ffffff",
      "border": "#ffffff24",
      "angle": 145,
      "pattern": "wash",
      "typography": null,
      "palette": "Editorial, not certified brand guidelines",
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/blue-guardian-futures.jpg",
          "source": "https://blueguardianfutures.com",
          "format": "jpg",
          "status": "legacy"
        }
      ]
    },
    "models": [
      {
        "name": "Elite",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://blueguardian.com/home?market=futures"
        ],
        "sizes": [
          {"size": 25000, "price": 165},
          {"size": 50000, "price": 231.67},
          {"size": 100000, "price": 365},
          {"size": 150000, "price": 498.33}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "platforms": "Tradovate",
        "frequency": "Every 3 days"
      },
      {
        "name": "Reserve",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://blueguardian.com/home?market=futures"
        ],
        "sizes": [
          {"size": 25000, "price": 90},
          {"size": 50000, "price": 148.33},
          {"size": 100000, "price": 265},
          {"size": 150000, "price": 373.33},
          {"size": 300000, "price": 698.33}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "platforms": "Tradovate",
        "consistency": "None when funded",
        "note": "Reference configuration. Daily loss option changes the fee."
      },
      {
        "name": "Zero",
        "market": "FUTURES",
        "kind": "Evaluation",
        "sources": [
          "https://blueguardian.com/home?market=futures"
        ],
        "sizes": [
          {"size": 25000, "price": 140},
          {"size": 50000, "price": 198.33},
          {"size": 100000, "price": 306.67},
          {"size": 150000, "price": 423.33}
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "platforms": "Tradovate",
        "frequency": "Daily",
        "daily": "None",
        "consistency": "None when funded"
      },
      {
        "name": "Direct",
        "market": "FUTURES",
        "kind": "Instant",
        "sources": [
          "https://blueguardian.com/home?market=futures"
        ],
        "sizes": [
          {"size": 25000, "price": 365},
          {"size": 50000, "price": 581.67},
          {"size": 100000, "price": 748.33},
          {"size": 150000, "price": 915}
        ],
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "platforms": "Tradovate",
        "consistency": "20% → 25% → 30%",
        "frequency": "Instant"
      }
    ]
  }
]
$library$;
BEGIN
  FOR f IN SELECT value FROM jsonb_array_elements(library) LOOP
    IF EXISTS (SELECT FROM "PropCatalogue" WHERE slug = f->>'slug') THEN
      RAISE NOTICE 'Preserving existing profile %', f->>'slug';
      CONTINUE;
    END IF;
    INSERT INTO "PropFirmDirectoryEntry"
      (id,"companyName",slug,markets,website,"logoUrl","sortOrder","updatedAt")
    VALUES ('library-'||(f->>'slug'), f->>'companyName', f->>'slug',
      ARRAY(SELECT jsonb_array_elements_text(f->'markets'))::"MarketCategory"[],
      f->>'website', f->>'logoUrl', (f->>'sortOrder')::integer, now())
    ON CONFLICT (slug) DO NOTHING;

    IF NOT EXISTS (SELECT FROM "PropFirmDirectoryEntry"
                   WHERE slug=f->>'slug' AND "companyName"=f->>'companyName' AND "isActive") THEN
      RAISE NOTICE 'Check inactive or renamed directory entry %', f->>'slug';
      CONTINUE;
    END IF;
    INSERT INTO "PropCatalogue" (slug,brand,"checkedAt")
    VALUES (f->>'slug',f->'brand',reviewed);
    FOR p IN SELECT value FROM jsonb_array_elements(f->'models') LOOP
      mid := (f->>'slug')||':'||(p->>'market');
      pid := mid||':'||(p->>'name');
      UPDATE "PropFirmDirectoryEntry"
      SET markets=array_append(markets,(p->>'market')::"MarketCategory"), "updatedAt"=now()
      WHERE slug=f->>'slug' AND NOT ((p->>'market')::"MarketCategory" = ANY(markets));
      INSERT INTO "PropMarket" (id,"firmSlug",market)
      VALUES (mid,f->>'slug',(p->>'market')::"MarketCategory") ON CONFLICT (id) DO NOTHING;
      INSERT INTO "PropProduct" (id,"marketId",name) VALUES (pid,mid,p->>'name');
      FOR v IN SELECT value FROM jsonb_array_elements(p->'sizes') LOOP
        vid := pid||':'||(v->>'size')||':USD';
        INSERT INTO "PropVariant" (id,"productId",size,currency)
        VALUES (vid,pid,(v->>'size')::integer,'USD');
        INSERT INTO "PropSpecification" (id,"variantId",revision,"verifiedAt",snapshot)
        VALUES (vid||':1',vid,1,reviewed,(p-'sizes') || v || '{"currency":"USD"}'::jsonb);
      END LOOP;
    END LOOP;
  END LOOP;
END $expand$;

-- Extend only the original product IDs. Previously enrolled accounts keep their
-- original immutable specification. A later curator revision always takes priority.
DO $fees$
DECLARE
  item jsonb; entry record; pid text; vid text; prior jsonb; spec jsonb;
  reviewed timestamp := '2027-01-01 18:00:00';
  updates jsonb := $prices$
[
  {
    "product":"fundednext:FUTURES:Rapid Daily",
    "prices":{"25000":64.99,"50000":149.99,"100000":249.99},
    "details":{"split":"90%","note":"Advertised Rapid Pro & Daily offer at review time. Promotional pricing may expire. Confirm the Daily plan fee at checkout."}
  },
  {
    "product":"topstep:FUTURES:Trading Combine",
    "prices":{"50000":49,"100000":99,"150000":199},
    "source":"https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions",
    "details":{"billing":"Monthly · Standard","addons":"Standard path adds $149 per Express Funded Account."},
    "alternative":{"50000":95,"100000":149,"150000":229}
  },
  {
    "product":"myfundedfutures:FUTURES:Signature",
    "prices":{"5000":125,"10000":233,"20000":467},
    "details":{"frequency":"Anytime","split":"80%","note":"Base one-time price before temporary offers."}
  },
  {
    "product":"the5ers:CFD:High Stakes · New",
    "prices":{"2500":19,"5000":35,"10000":69,"25000":176,"50000":249,"100000":405},
    "details":{"note":"New High Stakes pricing. Classic pricing differs."}
  },
  {
    "product":"goat-funded-trader:CFD:2 Step Promo",
    "prices":{"100000":99},
    "details":{"split":"80%","note":"Limited promotional model. The model-specific help centre lists 8% static loss and a $2,000 payout cap. Homepage configurations vary. Confirm limits and price before enrolment."}
  },
  {
    "product":"tradeify:FUTURES:Select",
    "prices":{"50000":165},
    "details":{"billing":"One-time","phases":[{"name":"Phase 1","target":"$3,000"}],"maximum":"$2,000","daily":"None","method":"End-of-day trailing","contracts":"4 minis / 40 micros","addons":"$109 reset","note":"Select evaluation with Daily payout option. Confirm availability and funded rules."}
  },
  {
    "product":"fxify:CFD:One Phase",
    "prices":{"5000":59,"10000":89,"15000":119,"25000":199,"50000":379,"100000":549,"200000":1049,"400000":2950},
    "details":{"name":"One Phase","market":"CFD","currency":"USD","kind":"One-step","sources":["https://fxify.com/programs/one-phase/"],"phases":[{"name":"Phase 1","target":"10%"}],"daily":"3%","maximum":"6% trailing","refund":"100% refundable fee subject to eligibility","note":"Base One Phase configuration."}
  },
  {
    "product":"fxify:CFD:Three Phase",
    "prices":{"5000":39,"10000":59,"15000":79,"25000":149,"50000":249,"100000":399,"200000":799,"400000":1599},
    "details":{"name":"Three Phase","market":"CFD","currency":"USD","kind":"Evaluation","sources":["https://fxify.com/programs/one-phase/"],"phases":[{"name":"Phase 1","target":"5%"},{"name":"Phase 2","target":"5%"},{"name":"Phase 3","target":"5%"}],"daily":"5%","maximum":"5%","refund":"100% refundable fee subject to eligibility","note":"Three Phase tab on the programme comparison table."}
  }
]
$prices$;
BEGIN
  FOR item IN SELECT value FROM jsonb_array_elements(updates) LOOP
    pid := item->>'product';
    IF pid='fxify:CFD:Three Phase' THEN
      INSERT INTO "PropProduct" (id,"marketId",name)
      VALUES (pid,'fxify:CFD','Three Phase') ON CONFLICT DO NOTHING;
      IF NOT FOUND THEN CONTINUE; END IF;
    END IF;
    FOR entry IN SELECT * FROM jsonb_each(item->'prices') LOOP
      vid := pid||':'||entry.key||':USD';
      IF pid LIKE 'fxify:%' THEN
        INSERT INTO "PropVariant" (id,"productId",size,currency)
        VALUES (vid,pid,entry.key::integer,'USD') ON CONFLICT DO NOTHING;
        IF FOUND THEN
          INSERT INTO "PropSpecification" (id,"variantId",revision,"verifiedAt",snapshot)
          VALUES (vid||':1',vid,1,reviewed,(item->'details')||jsonb_build_object('size',entry.key::integer,'price',entry.value));
          CONTINUE;
        END IF;
      END IF;
      SELECT s.snapshot INTO prior FROM "PropSpecification" s JOIN "PropVariant" v ON v.id=s."variantId"
      WHERE v.id=vid AND v."retiredAt" IS NULL AND s.id=vid||':1' AND s.revision=1
        AND s."verifiedAt" IS NOT NULL AND NOT (s.snapshot ? 'price')
        AND NOT EXISTS (SELECT FROM "PropSpecification" WHERE "variantId"=vid AND revision>1);
      IF NOT FOUND THEN CONTINUE; END IF;
      spec := prior || (item->'details') || jsonb_build_object('price',entry.value);
      IF item ? 'alternative' THEN
        spec := spec || jsonb_build_object('sources',(prior->'sources')||jsonb_build_array(item->>'source'),
          'note','No Activation Fee path: $'||(item->'alternative'->>entry.key)||'/month. Path fixed at purchase.');
      END IF;
      INSERT INTO "PropSpecification" (id,"variantId",revision,"verifiedAt",snapshot)
      VALUES (vid||':2',vid,2,reviewed,spec);
    END LOOP;
  END LOOP;
END $fees$;
