-- Published programme tables, not trader purchases. Existing enrolments keep their
-- specification IDs. Only the original fee-less FTMO snapshots receive a new revision.
DO $programmes$
DECLARE
  checked timestamp := '2027-01-01 18:44:00';
  f jsonb; p jsonb; v jsonb; firm text; mid text; pid text; vid text; rev integer;
  catalogue jsonb := $library$
[
  {
    "slug": "fundingpips",
    "models": [
      {
        "name": "1 Step Flex",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "12%"
          }
        ],
        "sources": [
          "https://help.fundingpips.com/hc/en-us/articles/34501697434385-1-Step-Flex",
          "https://help.fundingpips.com/hc/en-us/articles/48368490585105-Compare-Account-Models",
          "https://help.fundingpips.com/hc/en-us/articles/54054106686865-Trading-Platforms",
          "https://help.fundingpips.com/hc/en-us/articles/54054541068689-Leverage"
        ],
        "sizes": [
          {"size": 5000},
          {"size": 10000},
          {"size": 25000},
          {"size": 50000},
          {"size": 100000}
        ],
        "platforms": "MT5, cTrader or Match-Trader subject to region",
        "leverage": "Evaluation FX 1:100 standard, 1:30 with Swing or Swap-Free",
        "daily": "2% or 3%",
        "maximum": "12%",
        "minimum": "None",
        "split": "80% bi-weekly / 100% on demand with conditions",
        "note": "Confirm the fee and selected conditions at checkout."
      },
      {
        "name": "1 Step Labs 001",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "5%"
          }
        ],
        "sources": [
          "https://help.fundingpips.com/hc/en-us/articles/53187088949777-1-Step-Labs-001",
          "https://help.fundingpips.com/hc/en-us/articles/48368490585105-Compare-Account-Models",
          "https://help.fundingpips.com/hc/en-us/articles/54054106686865-Trading-Platforms",
          "https://help.fundingpips.com/hc/en-us/articles/54054541068689-Leverage"
        ],
        "sizes": [
          {"size": 100000}
        ],
        "platforms": "MT5, cTrader or Match-Trader subject to region",
        "leverage": "Evaluation FX 1:100 standard, 1:30 with Swing or Swap-Free",
        "daily": "1%",
        "maximum": "3% trailing (EOD)",
        "split": "85% daily once 3% in profit",
        "note": "Confirm the fee and selected conditions at checkout."
      },
      {
        "name": "2 Step Standard",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://help.fundingpips.com/hc/en-us/articles/34501809112081-2-Step-Standard",
          "https://help.fundingpips.com/hc/en-us/articles/48368490585105-Compare-Account-Models",
          "https://help.fundingpips.com/hc/en-us/articles/54054106686865-Trading-Platforms",
          "https://help.fundingpips.com/hc/en-us/articles/54054541068689-Leverage"
        ],
        "sizes": [
          {"size": 5000},
          {"size": 10000},
          {"size": 25000},
          {"size": 50000},
          {"size": 100000}
        ],
        "platforms": "MT5, cTrader or Match-Trader subject to region",
        "leverage": "Evaluation FX 1:100 standard, 1:30 with Swing or Swap-Free",
        "daily": "3% or 5%",
        "maximum": "10%",
        "minimum": "3 trading days per phase with 5% daily loss; none with 3%",
        "split": "60% weekly / 80% bi-weekly / 100% on demand with conditions",
        "note": "Confirm the fee and selected conditions at checkout."
      },
      {
        "name": "2 Step Flex",
        "market": "CFD",
        "kind": "Two-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          },
          {
            "name": "Phase 2",
            "target": "8%"
          }
        ],
        "sources": [
          "https://help.fundingpips.com/hc/en-us/articles/47835196271249-2-Step-Flex",
          "https://help.fundingpips.com/hc/en-us/articles/48368490585105-Compare-Account-Models",
          "https://help.fundingpips.com/hc/en-us/articles/54054106686865-Trading-Platforms",
          "https://help.fundingpips.com/hc/en-us/articles/54054541068689-Leverage"
        ],
        "sizes": [
          {"size": 5000},
          {"size": 10000},
          {"size": 25000},
          {"size": 50000},
          {"size": 100000}
        ],
        "platforms": "MT5, cTrader or Match-Trader subject to region",
        "leverage": "Evaluation FX 1:100 standard, 1:30 with Swing or Swap-Free",
        "daily": "4%",
        "maximum": "12%",
        "minimum": "1 trading day or 3 profitable days per phase by split",
        "split": "80%, 95% or 100% depending on reward conditions",
        "note": "Confirm the fee and selected conditions at checkout."
      },
      {
        "name": "2 Step Pro",
        "market": "CFD",
        "kind": "Two-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "6%"
          },
          {
            "name": "Phase 2",
            "target": "6%"
          }
        ],
        "sources": [
          "https://help.fundingpips.com/hc/en-us/articles/34502027344017-2-Step-Pro",
          "https://help.fundingpips.com/hc/en-us/articles/48368490585105-Compare-Account-Models",
          "https://help.fundingpips.com/hc/en-us/articles/54054106686865-Trading-Platforms",
          "https://help.fundingpips.com/hc/en-us/articles/54054541068689-Leverage"
        ],
        "sizes": [
          {"size": 5000},
          {"size": 10000},
          {"size": 25000},
          {"size": 50000},
          {"size": 100000},
          {"size": 200000}
        ],
        "platforms": "MT5, cTrader or Match-Trader subject to region",
        "leverage": "Evaluation FX 1:100 standard, 1:30 with Swing or Swap-Free",
        "daily": "3%",
        "maximum": "6%",
        "minimum": "None",
        "split": "80% weekly / 100% on demand with conditions",
        "note": "Confirm the fee and selected conditions at checkout."
      },
      {
        "name": "FundingPips Zero",
        "market": "CFD",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://help.fundingpips.com/hc/en-us/articles/34502157694865-FundingPips-Zero",
          "https://help.fundingpips.com/hc/en-us/articles/48368490585105-Compare-Account-Models",
          "https://help.fundingpips.com/hc/en-us/articles/54054106686865-Trading-Platforms",
          "https://help.fundingpips.com/hc/en-us/articles/54054541068689-Leverage"
        ],
        "sizes": [
          {"size": 5000},
          {"size": 10000},
          {"size": 25000},
          {"size": 50000},
          {"size": 100000},
          {"size": 200000}
        ],
        "platforms": "MT5, cTrader or Match-Trader subject to region",
        "daily": "3%",
        "maximum": "5% live trailing",
        "minimum": "7 profitable days (0.25% each) per rolling 30 days",
        "split": "95% bi-weekly",
        "note": "Confirm the fee and selected conditions at checkout.",
        "basis": "1% maximum open risk"
      }
    ]
  },
  {
    "slug": "equity-edge",
    "models": [
      {
        "name": "2 Step Legacy",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://equityedge.io/"
        ],
        "sizes": [
          {"size": 2500, "price": 25},
          {"size": 5000, "price": 32},
          {"size": 10000, "price": 59},
          {"size": 25000, "price": 153},
          {"size": 50000, "price": 296},
          {"size": 100000, "price": 549}
        ],
        "billing": "One-time fee",
        "daily": "5%",
        "maximum": "10%",
        "period": "Unlimited",
        "minimum": "2 Days",
        "leverage": "Up to 1:40",
        "note": "Funded daily loss 5%, maximum loss 10%."
      },
      {
        "name": "2 Step Swift",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://equityedge.io/"
        ],
        "sizes": [
          {"size": 2500, "price": 18},
          {"size": 5000, "price": 22},
          {"size": 10000, "price": 46},
          {"size": 25000, "price": 142},
          {"size": 50000, "price": 274},
          {"size": 100000, "price": 472}
        ],
        "billing": "One-time fee",
        "daily": "4%",
        "maximum": "8%",
        "period": "Unlimited",
        "minimum": "2 Days",
        "leverage": "Up to 1:30",
        "note": "Funded daily loss 4%, maximum loss 8%."
      },
      {
        "name": "2 Step Flagship",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://equityedge.io/"
        ],
        "sizes": [
          {"size": 2500, "price": 40},
          {"size": 5000, "price": 60},
          {"size": 10000, "price": 105},
          {"size": 25000, "price": 205},
          {"size": 50000, "price": 325},
          {"size": 100000, "price": 565},
          {"size": 200000, "price": 1125}
        ],
        "billing": "One-time fee",
        "daily": "4%",
        "maximum": "10%",
        "period": "Unlimited",
        "minimum": "3 Days",
        "leverage": "Up to 1:100",
        "note": "Funded daily loss 4%, maximum loss 10%."
      },
      {
        "name": "1 Step Legacy",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "sources": [
          "https://equityedge.io/"
        ],
        "sizes": [
          {"size": 2500, "price": 24},
          {"size": 5000, "price": 29},
          {"size": 10000, "price": 54},
          {"size": 25000, "price": 128},
          {"size": 50000, "price": 278},
          {"size": 100000, "price": 526}
        ],
        "billing": "One-time fee",
        "daily": "4%",
        "maximum": "6%",
        "period": "Unlimited",
        "minimum": "2 Days",
        "leverage": "Up to 1:40",
        "note": "Funded daily loss 4%, maximum loss 6%."
      },
      {
        "name": "1 Step Swift",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "8%"
          }
        ],
        "sources": [
          "https://equityedge.io/"
        ],
        "sizes": [
          {"size": 2500, "price": 15},
          {"size": 5000, "price": 19},
          {"size": 10000, "price": 42},
          {"size": 25000, "price": 117},
          {"size": 50000, "price": 257},
          {"size": 100000, "price": 407}
        ],
        "billing": "One-time fee",
        "daily": "3%",
        "maximum": "5%",
        "period": "Unlimited",
        "minimum": "2 Days",
        "leverage": "Up to 1:30",
        "note": "Funded daily loss 3%, maximum loss 5%."
      },
      {
        "name": "1 Step Flagship",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "sources": [
          "https://equityedge.io/"
        ],
        "sizes": [
          {"size": 2500, "price": 35},
          {"size": 5000, "price": 55},
          {"size": 10000, "price": 98},
          {"size": 25000, "price": 198},
          {"size": 50000, "price": 315},
          {"size": 100000, "price": 550},
          {"size": 200000, "price": 1099}
        ],
        "billing": "One-time fee",
        "daily": "4%",
        "maximum": "6%",
        "period": "Unlimited",
        "minimum": "2 Days",
        "leverage": "Up to 1:50",
        "note": "Funded daily loss 4%, maximum loss 6%."
      },
      {
        "name": "Instant",
        "market": "CFD",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://equityedge.io/"
        ],
        "sizes": [
          {"size": 2500, "price": 24},
          {"size": 5000, "price": 50},
          {"size": 10000, "price": 75},
          {"size": 25000, "price": 151},
          {"size": 50000, "price": 175},
          {"size": 100000, "price": 305},
          {"size": 200000, "price": 605},
          {"size": 300000, "price": 899}
        ],
        "billing": "One-time fee",
        "daily": "3%",
        "maximum": "5%",
        "period": "Unlimited",
        "minimum": "7 Days",
        "leverage": "Up to 1:30",
        "consistency": "15%",
        "inactivity": "30 days",
        "note": "1% risk limit and 3% cushion."
      }
    ],
    "companyName": "Equity Edge",
    "markets": [
      "CFD"
    ],
    "website": "https://equityedge.io/",
    "logoUrl": "/prop-firm-logos/library/equity-edge.png",
    "sortOrder": 112,
    "brand": {
      "primary": "#173552",
      "secondary": "#182135",
      "accent": "#9fddff",
      "surface": "#0c1220",
      "text": "#ffffff",
      "border": "#536084",
      "angle": 128,
      "pattern": "wash",
      "palette": "Editorial",
      "typography": null,
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/library/equity-edge.png",
          "source": "https://framerusercontent.com/images/AQ5zSxV23p8B0Atn3O9xlSvaUU.png",
          "format": "png",
          "status": "official",
          "checked": "2027-01-01"
        }
      ]
    }
  },
  {
    "slug": "alpha-capital-group",
    "models": [
      {
        "name": "Alpha One 6%",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "6%"
          }
        ],
        "sources": [
          "https://alphacapitalgroup.uk/product"
        ],
        "sizes": [
          {"size": 5000, "price": 37},
          {"size": 10000, "price": 67},
          {"size": 25000, "price": 157},
          {"size": 50000, "price": 237},
          {"size": 100000, "price": 397},
          {"size": 200000, "price": 647}
        ],
        "daily": "3%",
        "maximum": "4% trailing",
        "minimum": "1",
        "leverage": "1:30",
        "news": "Allowed",
        "weekend": "Allowed",
        "fundedNews": "10-min window",
        "split": "80% (90% add-on)",
        "note": "Funded daily loss 4%, maximum loss 4% trailing. Confirm current quote in the configurator."
      },
      {
        "name": "Alpha One 10%",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "sources": [
          "https://alphacapitalgroup.uk/product"
        ],
        "sizes": [
          {"size": 5000, "price": 47},
          {"size": 10000, "price": 87},
          {"size": 25000, "price": 187},
          {"size": 50000, "price": 277},
          {"size": 100000, "price": 477},
          {"size": 200000, "price": 947}
        ],
        "daily": "4%",
        "maximum": "6% trailing",
        "minimum": "1",
        "leverage": "1:30",
        "news": "Allowed",
        "weekend": "Allowed",
        "fundedNews": "10-min window",
        "split": "80% (90% add-on)",
        "note": "Funded daily loss 4%, maximum loss 6% trailing. Confirm current quote in the configurator."
      },
      {
        "name": "Alpha One 12%",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "12%"
          }
        ],
        "sources": [
          "https://alphacapitalgroup.uk/product"
        ],
        "sizes": [
          {"size": 5000, "price": 57},
          {"size": 10000, "price": 107},
          {"size": 25000, "price": 217},
          {"size": 50000, "price": 347},
          {"size": 100000, "price": 587}
        ],
        "daily": "5%",
        "maximum": "8% trailing",
        "minimum": "1",
        "leverage": "1:30",
        "news": "Allowed",
        "weekend": "Allowed",
        "fundedNews": "10-min window",
        "split": "80% (90% add-on)",
        "note": "Funded daily loss 5%, maximum loss 8% trailing. Confirm current quote in the configurator."
      },
      {
        "name": "Alpha Pro 6%",
        "market": "CFD",
        "kind": "Two-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "6%"
          },
          {
            "name": "Phase 2",
            "target": "6%"
          }
        ],
        "sources": [
          "https://alphacapitalgroup.uk/product"
        ],
        "sizes": [
          {"size": 5000, "price": 27, "addons": "Bi-weekly payout option: $30. Confirm payout selection at checkout."},
          {"size": 10000, "price": 47, "addons": "Bi-weekly payout option: $55. Confirm payout selection at checkout."},
          {"size": 25000, "price": 117, "addons": "Bi-weekly payout option: $127. Confirm payout selection at checkout."},
          {"size": 50000, "price": 217, "addons": "Bi-weekly payout option: $227. Confirm payout selection at checkout."},
          {"size": 100000, "price": 397, "addons": "Bi-weekly payout option: $427. Confirm payout selection at checkout."},
          {"size": 200000, "price": 797, "addons": "Bi-weekly payout option: $847. Confirm payout selection at checkout."}
        ],
        "billing": "On demand",
        "daily": "3%",
        "maximum": "6% static",
        "minimum": "3 each phase",
        "leverage": "Up to 1:100",
        "news": "Allowed",
        "weekend": "Allowed",
        "fundedNews": "10-min window",
        "split": "80% / 90% OD add-on",
        "frequency": "Bi-weekly or On-Demand",
        "note": "Funded daily loss 3%, maximum loss 6% static. Confirm current quote in the configurator."
      },
      {
        "name": "Alpha Pro 8%",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://alphacapitalgroup.uk/product"
        ],
        "sizes": [
          {"size": 5000, "price": 37, "addons": "Bi-weekly payout option: $40. Confirm payout selection at checkout."},
          {"size": 10000, "price": 57, "addons": "Bi-weekly payout option: $67. Confirm payout selection at checkout."},
          {"size": 25000, "price": 177, "addons": "Bi-weekly payout option: $197. Confirm payout selection at checkout."},
          {"size": 50000, "price": 297, "addons": "Bi-weekly payout option: $327. Confirm payout selection at checkout."},
          {"size": 100000, "price": 527, "addons": "Bi-weekly payout option: $577. Confirm payout selection at checkout."},
          {"size": 200000, "price": 997, "addons": "Bi-weekly payout option: $1097. Confirm payout selection at checkout."}
        ],
        "billing": "On demand",
        "daily": "4%",
        "maximum": "8% static",
        "minimum": "3 each phase",
        "leverage": "Up to 1:100",
        "news": "Allowed",
        "weekend": "Allowed",
        "fundedNews": "10-min window",
        "split": "80% / 90% OD add-on",
        "frequency": "Bi-weekly or On-Demand",
        "note": "Funded daily loss 4%, maximum loss 8% static. Confirm current quote in the configurator."
      },
      {
        "name": "Alpha Pro 10%",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://alphacapitalgroup.uk/product"
        ],
        "sizes": [
          {"size": 5000, "price": 33, "addons": "Bi-weekly payout option: $37. Confirm payout selection at checkout."},
          {"size": 10000, "price": 77, "addons": "Bi-weekly payout option: $87. Confirm payout selection at checkout."},
          {"size": 25000, "price": 177, "addons": "Bi-weekly payout option: $197. Confirm payout selection at checkout."},
          {"size": 50000, "price": 267, "addons": "Bi-weekly payout option: $297. Confirm payout selection at checkout."},
          {"size": 100000, "price": 447, "addons": "Bi-weekly payout option: $497. Confirm payout selection at checkout."},
          {"size": 200000, "price": 897, "addons": "Bi-weekly payout option: $997. Confirm payout selection at checkout."}
        ],
        "billing": "On demand",
        "daily": "5%",
        "maximum": "10% static",
        "minimum": "3 each phase",
        "leverage": "Up to 1:100",
        "news": "Allowed",
        "weekend": "Allowed",
        "fundedNews": "10-min window",
        "split": "80% / 90% OD add-on",
        "frequency": "Bi-weekly or On-Demand",
        "note": "Funded daily loss 5%, maximum loss 10% static. Confirm current quote in the configurator."
      },
      {
        "name": "Alpha Swing",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://alphacapitalgroup.uk/product"
        ],
        "sizes": [
          {"size": 5000, "price": 70},
          {"size": 10000, "price": 147},
          {"size": 25000, "price": 247},
          {"size": 50000, "price": 357},
          {"size": 100000, "price": 577},
          {"size": 200000, "price": 1097}
        ],
        "daily": "5%",
        "maximum": "10% static",
        "minimum": "3 each phase",
        "leverage": "1:30",
        "news": "Allowed",
        "weekend": "Allowed",
        "fundedNews": "2-min rule",
        "split": "80%",
        "frequency": "On-Demand",
        "note": "Funded daily loss 5%, maximum loss 10% static. Confirm current quote in the configurator."
      },
      {
        "name": "Alpha Direct",
        "market": "CFD",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://alphacapitalgroup.uk/product"
        ],
        "sizes": [
          {"size": 2500, "price": 30},
          {"size": 5000, "price": 67},
          {"size": 10000, "price": 97},
          {"size": 25000, "price": 197},
          {"size": 50000, "price": 257},
          {"size": 100000, "price": 457},
          {"size": 200000, "price": 897}
        ],
        "daily": "3%",
        "maximum": "5% trailing to b/e",
        "leverage": "1:30",
        "news": "10-min window",
        "weekend": "No",
        "fundedNews": "10-min window",
        "split": "90%",
        "consistency": "15% Best Day Rule + 1% Minimum profit",
        "note": "Funded daily loss 3%, maximum loss 5% trailing to b/e. Confirm current quote in the configurator."
      }
    ]
  },
  {
    "slug": "ftmo",
    "models": [
      {
        "name": "FTMO Challenge: 1-Step",
        "market": "CFD",
        "kind": "One-step",
        "sources": [
          "https://ftmo.com/en/1-step-challenge/",
          "https://ftmo.com/en/trading-objectives/",
          "https://ftmo.com/en/how-it-works/",
          "https://ftmo.com/en/instant-account/"
        ],
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "daily": "3%",
        "maximum": "10%",
        "method": "End-of-day trailing",
        "period": "Unlimited",
        "reset": "00:00 CE(S)T",
        "basis": "Midnight balance less daily allowance on initial simulated capital",
        "openPositions": true,
        "consistency": "50% best day • check applicable rule version",
        "note": "Standard conditions. Optional checkout configurations can change limits.",
        "priceCurrency": "EUR",
        "sizes": [
          {"size": 200000, "price": 999},
          {"size": 100000, "price": 499},
          {"size": 50000, "price": 319},
          {"size": 25000, "price": 199},
          {"size": 10000, "price": 79}
        ]
      },
      {
        "name": "FTMO Challenge: 2-Step",
        "market": "CFD",
        "kind": "Two-step",
        "sources": [
          "https://ftmo.com/en/2-step-challenge/",
          "https://ftmo.com/en/trading-objectives/",
          "https://ftmo.com/en/how-it-works/",
          "https://ftmo.com/en/instant-account/"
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
        "daily": "5%",
        "maximum": "10%",
        "method": "Static",
        "minimum": "4 days per phase",
        "period": "Unlimited",
        "reset": "00:00 CE(S)T",
        "basis": "Midnight balance less daily allowance on initial simulated capital",
        "openPositions": true,
        "note": "Standard conditions. Optional checkout configurations can change limits.",
        "priceCurrency": "EUR",
        "sizes": [
          {"size": 200000, "price": 1080},
          {"size": 100000, "price": 540},
          {"size": 50000, "price": 345},
          {"size": 25000, "price": 250},
          {"size": 10000, "price": 89}
        ]
      },
      {
        "name": "FTMO Instant Account",
        "market": "CFD",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://ftmo.com/en/instant-account/"
        ],
        "sizes": [
          {"size": 100000, "price": 2999},
          {"size": 50000, "price": 1499},
          {"size": 25000, "price": 749},
          {"size": 10000, "price": 339},
          {"size": 5000, "price": 169}
        ],
        "priceCurrency": "EUR",
        "daily": "3%",
        "maximum": "10%",
        "split": "90%",
        "consistency": "30%",
        "billing": "One-time fee"
      },
      {
        "name": "Growth",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://ftmo.com/en/futures/comparison-table/"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 119,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ],
            "contracts": "5 Mini",
            "daily": "None",
            "maximum": "$2,000",
            "note": "Reset $109. No activation fee. Sim-funded daily limit: $1,000 soft."
          },
          {
            "size": 100000,
            "price": 169,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ],
            "contracts": "10 Mini",
            "daily": "None",
            "maximum": "$3,000",
            "note": "Reset $159. No activation fee. Sim-funded daily limit: $2,000 soft."
          },
          {
            "size": 150000,
            "price": 229,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ],
            "contracts": "15 Mini",
            "daily": "None",
            "maximum": "$4,500",
            "note": "Reset $219. No activation fee. Sim-funded daily limit: $3,000 soft."
          }
        ],
        "billing": "Monthly subscription",
        "method": "End of day",
        "consistency": "40%",
        "split": "90%"
      },
      {
        "name": "Pro",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://ftmo.com/en/futures/comparison-table/"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 139,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ],
            "contracts": "5 Mini",
            "daily": "$1,000 hard",
            "maximum": "$3,000",
            "note": "Reset $129. No activation fee. Sim-funded daily limit: $1,000 hard."
          },
          {
            "size": 100000,
            "price": 199,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ],
            "contracts": "10 Mini",
            "daily": "$1,500 hard",
            "maximum": "$4,500",
            "note": "Reset $189. No activation fee. Sim-funded daily limit: $1,500 hard."
          },
          {
            "size": 150000,
            "price": 269,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ],
            "contracts": "15 Mini",
            "daily": "$2,000 hard",
            "maximum": "$6,000",
            "note": "Reset $259. No activation fee. Sim-funded daily limit: $2,000 hard."
          }
        ],
        "billing": "Monthly subscription",
        "method": "End of day",
        "consistency": "50%",
        "split": "90%"
      }
    ]
  },
  {
    "slug": "brightfunded",
    "models": [
      {
        "name": "1-Step Daily",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "sources": [
          "https://brightfunded.com/cfds/1-step-daily"
        ],
        "sizes": [
          {"size": 5000, "price": 49},
          {"size": 10000, "price": 97},
          {"size": 25000, "price": 197},
          {"size": 50000, "price": 297},
          {"size": 100000, "price": 497},
          {"size": 200000, "price": 997}
        ],
        "daily": "3%",
        "maximum": "6%",
        "priceCurrency": "EUR",
        "split": "Up to 90%",
        "minimum": "None",
        "frequency": "Daily"
      },
      {
        "name": "2-Step Bright",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://brightfunded.com/cfds/2-step-bright"
        ],
        "sizes": [
          {"size": 5000, "price": 47},
          {"size": 10000, "price": 87},
          {"size": 25000, "price": 187},
          {"size": 50000, "price": 277},
          {"size": 100000, "price": 477},
          {"size": 200000, "price": 947}
        ],
        "daily": "4%",
        "maximum": "8% static",
        "priceCurrency": "EUR",
        "split": "Up to 90%",
        "minimum": "3 days at 0.5% or more each",
        "frequency": "14 days"
      },
      {
        "name": "Instant",
        "market": "CFD",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://brightfunded.com/cfds/instant"
        ],
        "sizes": [
          {"size": 5000, "price": 45},
          {"size": 10000, "price": 85},
          {"size": 25000, "price": 177},
          {"size": 50000, "price": 267},
          {"size": 100000, "price": 457},
          {"size": 200000, "price": 897}
        ],
        "daily": "3%",
        "maximum": "5%",
        "priceCurrency": "EUR",
        "split": "Up to 90%",
        "consistency": "15% best day",
        "note": "Maximum open risk 1%."
      },
      {
        "name": "BrightCore",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://brightfunded.com/futures/brightcore"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 130,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ],
            "maximum": "$1,000",
            "method": "End of Day",
            "consistency": "40% (evaluation only)",
            "contracts": "2 Minis / 20 Micros",
            "frequency": "5 Days",
            "withdrawal": "Cap: $1,000 / Cycle"
          },
          {
            "size": 100000,
            "price": 340,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ],
            "maximum": "$3,000",
            "method": "End of Day",
            "consistency": "40% (evaluation only)",
            "contracts": "8 Minis / 80 Micros",
            "frequency": "5 Days",
            "withdrawal": "Cap: $3,000 / Cycle"
          },
          {
            "size": 50000,
            "price": 190,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ],
            "maximum": "$2,000",
            "method": "End of Day",
            "consistency": "40% (evaluation only)",
            "contracts": "4 Minis / 40 Micros",
            "frequency": "5 Days",
            "withdrawal": "Cap: $2,000 / Cycle"
          },
          {
            "size": 150000,
            "price": 460,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ],
            "maximum": "$4,500",
            "method": "End of Day",
            "consistency": "40% (evaluation only)",
            "contracts": "12 Minis / 120 Micros",
            "frequency": "5 Days",
            "withdrawal": "Cap: $4,000 / Cycle"
          }
        ],
        "daily": "None",
        "split": "Up to 100%"
      },
      {
        "name": "BrightPlus",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://brightfunded.com/futures/brightplus"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 120,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ],
            "maximum": "$1,000",
            "method": "Intraday (Real Time)",
            "consistency": "50% (evaluation only)",
            "contracts": "2 Minis / 20 Micros",
            "frequency": "Daily",
            "withdrawal": "Cap: $1,000 / Day"
          },
          {
            "size": 100000,
            "price": 280,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ],
            "maximum": "$3,000",
            "method": "Intraday (Real Time)",
            "consistency": "50% (evaluation only)",
            "contracts": "8 Minis / 80 Micros",
            "frequency": "Daily",
            "withdrawal": "Cap: $3,000 / Day"
          },
          {
            "size": 50000,
            "price": 165,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ],
            "maximum": "$2,000",
            "method": "Intraday (Real Time)",
            "consistency": "50% (evaluation only)",
            "contracts": "4 Minis / 40 Micros",
            "frequency": "Daily",
            "withdrawal": "Cap: $2,000 / Day"
          },
          {
            "size": 150000,
            "price": 380,
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ],
            "maximum": "$4,500",
            "method": "Intraday (Real Time)",
            "consistency": "50% (evaluation only)",
            "contracts": "12 Minis / 120 Micros",
            "frequency": "Daily",
            "withdrawal": "Cap: $4,000 / Day"
          }
        ],
        "daily": "None",
        "split": "Up to 100%"
      },
      {
        "name": "Free $1K Challenge",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "sources": [
          "https://brightfunded.com/cfds/free-1k-challenge"
        ],
        "sizes": [
          {"size": 1000, "price": 0}
        ],
        "minimum": "5 trading days with a trade open at least 60 seconds",
        "period": "Unlimited",
        "split": "80%",
        "daily": "3%",
        "maximum": "6% trailing",
        "note": "Once per person. Daily availability is limited by country."
      }
    ],
    "companyName": "BrightFunded",
    "markets": [
      "CFD",
      "FUTURES"
    ],
    "website": "https://brightfunded.com/",
    "logoUrl": "/prop-firm-logos/library/brightfunded.png",
    "sortOrder": 115,
    "brand": {
      "primary": "#362261",
      "secondary": "#182135",
      "accent": "#dbc8ff",
      "surface": "#0c1220",
      "text": "#ffffff",
      "border": "#536084",
      "angle": 128,
      "pattern": "wash",
      "palette": "Editorial",
      "typography": null,
      "assets": [
        {
          "kind": "icon",
          "path": "/prop-firm-logos/library/brightfunded.png",
          "source": "https://framerusercontent.com/images/wMBYpuHt6MZGcEbBvKD4slEqxS4.png",
          "format": "png",
          "status": "official",
          "checked": "2027-01-01"
        }
      ]
    }
  },
  {
    "slug": "goat-funded-trader",
    "models": [
      {
        "name": "1 Step GOAT",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "10%"
          }
        ],
        "sources": [
          "https://help.goatfundedtrader.com/1-step.html",
          "https://www.goatfundedtrader.com/",
          "https://www.goatfundedtrader.com/pricing-data.js"
        ],
        "sizes": [
          {"size": 5000, "price": 80, "addons": "Alternative configurations where offered: 2% daily: $57"},
          {"size": 10000, "price": 140, "addons": "Alternative configurations where offered: 2% daily: $90"},
          {"size": 25000, "price": 240, "addons": "Alternative configurations where offered: 2% daily: $163"},
          {"size": 50000, "price": 340, "addons": "Alternative configurations where offered: 2% daily: $247"},
          {"size": 100000, "price": 573, "addons": "Alternative configurations where offered: 2% daily: $413"},
          {"size": 200000, "price": 990, "addons": "Alternative configurations where offered: 2% daily: $747"}
        ],
        "daily": "3%",
        "maximum": "6%",
        "consistency": "NO",
        "minimum": "3 profitable days per evaluation phase",
        "method": "Static"
      },
      {
        "name": "2 Step GOAT",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://help.goatfundedtrader.com/2-step-goat.html",
          "https://www.goatfundedtrader.com/",
          "https://www.goatfundedtrader.com/pricing-data.js"
        ],
        "sizes": [
          {"size": 5000, "price": 37, "addons": "Alternative configurations where offered: 1% floating loss: $23"},
          {"size": 10000, "price": 78, "addons": "Alternative configurations where offered: 1% floating loss: $50"},
          {"size": 25000, "price": 176, "addons": "Alternative configurations where offered: 1% floating loss: $122"},
          {"size": 50000, "price": 346, "addons": "Alternative configurations where offered: 1% floating loss: $230"},
          {"size": 100000, "price": 521, "addons": "Alternative configurations where offered: 1% floating loss: $356"},
          {"size": 150000, "price": 842, "addons": "Alternative configurations where offered: 1% floating loss: $590"}
        ],
        "daily": "4%",
        "maximum": "10%",
        "consistency": "NO",
        "minimum": "3 profitable days per evaluation phase",
        "method": "Static"
      },
      {
        "name": "Instant Hero",
        "market": "CFD",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://help.goatfundedtrader.com/instant-hero.html",
          "https://www.goatfundedtrader.com/",
          "https://www.goatfundedtrader.com/pricing-data.js"
        ],
        "sizes": [
          {"size": 5000, "price": 28},
          {"size": 10000, "price": 107},
          {"size": 15000, "price": 157},
          {"size": 25000, "price": 240},
          {"size": 50000, "price": 357},
          {"size": 100000, "price": 657},
          {"size": 200000, "price": 1157},
          {"size": 300000, "price": 1663},
          {"size": 400000, "price": 2330}
        ],
        "daily": "3%",
        "maximum": "5%",
        "consistency": "15%",
        "minimum": "6 profitable days at 0.5%",
        "split": "90%-100% add-on",
        "method": "Trailing",
        "note": "1% floating loss rule."
      },
      {
        "name": "Instant Daily",
        "market": "CFD",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://help.goatfundedtrader.com/instant-daily.html",
          "https://www.goatfundedtrader.com/",
          "https://www.goatfundedtrader.com/pricing-data.js"
        ],
        "sizes": [
          {"size": 1000, "price": 28, "addons": "Alternative configurations where offered: Static max loss: $48"},
          {"size": 2500, "price": 68, "addons": "Alternative configurations where offered: Static max loss: $116"},
          {"size": 5000, "price": 128, "addons": "Alternative configurations where offered: Static max loss: $196"},
          {"size": 10000, "price": 228, "addons": "Alternative configurations where offered: Static max loss: $356"},
          {"size": 25000, "price": 528, "addons": "Alternative configurations where offered: Static max loss: $859"},
          {"size": 50000, "price": 916, "addons": "Alternative configurations where offered: Static max loss: $1291"}
        ],
        "daily": "None",
        "maximum": "3% trailing",
        "consistency": "NO",
        "minimum": "0",
        "frequency": "Daily",
        "split": "Up to 80%",
        "note": "30-day account validity."
      },
      {
        "name": "2 Step Premium",
        "market": "CFD",
        "kind": "Two-step",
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
        "sources": [
          "https://help.goatfundedtrader.com/2-step-premium.html",
          "https://www.goatfundedtrader.com/",
          "https://www.goatfundedtrader.com/pricing-data.js"
        ],
        "sizes": [
          {"size": 5000, "price": 47, "addons": "Alternative configurations where offered: 6% phase 2: $40; 3% daily: $33; 6% phase 2 + 3% daily: $27; 5% daily: $55; 6% phase 2 + 5% daily: $47"},
          {"size": 10000, "price": 113, "addons": "Alternative configurations where offered: 6% phase 2: $90; 3% daily: $73; 6% phase 2 + 3% daily: $50; 5% daily: $133; 6% phase 2 + 5% daily: $105"},
          {"size": 25000, "price": 280, "addons": "Alternative configurations where offered: 6% phase 2: $223; 3% daily: $190; 6% phase 2 + 3% daily: $133; 5% daily: $328; 6% phase 2 + 5% daily: $261"},
          {"size": 50000, "price": 430, "addons": "Alternative configurations where offered: 6% phase 2: $357; 3% daily: $307; 6% phase 2 + 3% daily: $233; 5% daily: $503; 6% phase 2 + 5% daily: $417"},
          {"size": 100000, "price": 697, "addons": "Alternative configurations where offered: 6% phase 2: $623; 3% daily: $523; 6% phase 2 + 3% daily: $450; 5% daily: $815; 6% phase 2 + 5% daily: $729"},
          {"size": 200000, "price": 1247, "addons": "Alternative configurations where offered: 6% phase 2: $1157; 3% daily: $1040; 6% phase 2 + 3% daily: $950; 5% daily: $1459; 6% phase 2 + 5% daily: $1353"}
        ],
        "daily": "4%",
        "maximum": "10%",
        "consistency": "NO",
        "minimum": "3 profitable days per evaluation phase",
        "frequency": "After Min Trading Days",
        "split": "85%-100% add-on",
        "method": "Static"
      },
      {
        "name": "GOAT Blitz",
        "market": "CFD",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": "3%"
          }
        ],
        "sources": [
          "https://help.goatfundedtrader.com/goat-blitz.html",
          "https://www.goatfundedtrader.com/",
          "https://www.goatfundedtrader.com/pricing-data.js"
        ],
        "sizes": [
          {"size": 2500, "price": 47},
          {"size": 5000, "price": 77},
          {"size": 10000, "price": 117},
          {"size": 25000, "price": 247},
          {"size": 50000, "price": 387},
          {"size": 100000, "price": 617}
        ],
        "daily": "3%",
        "maximum": "5% trailing",
        "minimum": "5 profitable days",
        "note": "2% maximum open risk. Funded consistency 15%."
      },
      {
        "name": "Instant Premium",
        "market": "CFD",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://help.goatfundedtrader.com/instant-premium.html",
          "https://www.goatfundedtrader.com/",
          "https://www.goatfundedtrader.com/pricing-data.js"
        ],
        "sizes": [
          {"size": 5000, "price": 148},
          {"size": 10000, "price": 330},
          {"size": 15000, "price": 480},
          {"size": 25000, "price": 663},
          {"size": 50000, "price": 930},
          {"size": 100000, "price": 1480},
          {"size": 150000, "price": 2480}
        ],
        "daily": "3%",
        "maximum": "6%",
        "consistency": "NO",
        "minimum": "5 profitable days at 0.5%",
        "frequency": "Bi-weekly",
        "split": "80%",
        "leverage": "1:50",
        "method": "Trailing",
        "note": "1% floating loss rule."
      },
      {
        "name": "GOAT Daily · Intraday funded",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/daily-payouts.html"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 164,
            "daily": "$500",
            "maximum": "$1,000",
            "contracts": "2 Mini / 20 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ],
            "note": "Funded drawdown: Intraday. Daily limit options: 50% reduction +$22, no limit +$33."
          },
          {
            "size": 50000,
            "price": 220,
            "daily": "$1,000",
            "maximum": "$2,000",
            "contracts": "4 Mini / 40 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ],
            "note": "Funded drawdown: Intraday. Daily limit options: 50% reduction +$33, no limit +$55."
          },
          {
            "size": 100000,
            "price": 353,
            "daily": "$1,500",
            "maximum": "$3,000",
            "contracts": "6 Mini / 60 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ],
            "note": "Funded drawdown: Intraday. Daily limit options: 50% reduction +$55, no limit +$89."
          },
          {
            "size": 150000,
            "price": 508,
            "daily": "$2,250",
            "maximum": "$4,500",
            "contracts": "8 Mini / 80 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ],
            "note": "Funded drawdown: Intraday. Daily limit options: 50% reduction +$78, no limit +$123."
          }
        ],
        "method": "EOD trailing",
        "split": "Up to 90%"
      },
      {
        "name": "GOAT Daily · EOD funded",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/daily-payouts.html"
        ],
        "sizes": [
          {
            "size": 25000,
            "price": 306,
            "daily": "$500",
            "maximum": "$1,000",
            "contracts": "2 Mini / 20 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,500"
              }
            ],
            "note": "Funded drawdown: EOD. Daily limit options: 50% reduction +$22, no limit +$33."
          },
          {
            "size": 50000,
            "price": 408,
            "daily": "$1,000",
            "maximum": "$2,000",
            "contracts": "4 Mini / 40 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ],
            "note": "Funded drawdown: EOD. Daily limit options: 50% reduction +$33, no limit +$55."
          },
          {
            "size": 100000,
            "price": 653,
            "daily": "$1,500",
            "maximum": "$3,000",
            "contracts": "6 Mini / 60 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ],
            "note": "Funded drawdown: EOD. Daily limit options: 50% reduction +$55, no limit +$89."
          },
          {
            "size": 150000,
            "price": 920,
            "daily": "$2,250",
            "maximum": "$4,500",
            "contracts": "8 Mini / 80 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ],
            "note": "Funded drawdown: EOD. Daily limit options: 50% reduction +$78, no limit +$123."
          }
        ],
        "method": "EOD trailing",
        "split": "Up to 90%"
      },
      {
        "name": "Flex · Daily limit / 40%",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/flex-challenge.html"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 175,
            "daily": "$1,000",
            "maximum": "$2,000",
            "contracts": "3 Mini / 30 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 308,
            "daily": "$1,500",
            "maximum": "$3,000",
            "contracts": "5 Mini / 50 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 448,
            "daily": "$2,500",
            "maximum": "$4,500",
            "contracts": "8 Mini / 80 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "method": "EOD trailing",
        "split": "Up to 90%",
        "consistency": "40%"
      },
      {
        "name": "Flex · No daily limit / 40%",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/flex-challenge.html"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 264,
            "daily": "None",
            "maximum": "$2,000",
            "contracts": "3 Mini / 30 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 420,
            "daily": "None",
            "maximum": "$3,000",
            "contracts": "5 Mini / 50 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 571,
            "daily": "None",
            "maximum": "$4,500",
            "contracts": "8 Mini / 80 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "method": "EOD trailing",
        "split": "Up to 90%",
        "consistency": "40%"
      },
      {
        "name": "Flex · Daily limit / 50%",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/flex-challenge.html"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 197,
            "daily": "$1,000",
            "maximum": "$2,000",
            "contracts": "3 Mini / 30 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 351,
            "daily": "$1,500",
            "maximum": "$3,000",
            "contracts": "5 Mini / 50 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 515,
            "daily": "$2,500",
            "maximum": "$4,500",
            "contracts": "8 Mini / 80 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "method": "EOD trailing",
        "split": "Up to 90%",
        "consistency": "50%"
      },
      {
        "name": "Flex · No daily limit / 50%",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/flex-challenge.html"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 302,
            "daily": "None",
            "maximum": "$2,000",
            "contracts": "3 Mini / 30 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 462,
            "daily": "None",
            "maximum": "$3,000",
            "contracts": "5 Mini / 50 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 635,
            "daily": "None",
            "maximum": "$4,500",
            "contracts": "8 Mini / 80 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "method": "EOD trailing",
        "split": "Up to 90%",
        "consistency": "50%"
      },
      {
        "name": "EOD · 35% consistency",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/eod-challenge.html"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 131,
            "daily": "None",
            "maximum": "$2,000",
            "contracts": "5 Mini / 50 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 220,
            "daily": "None",
            "maximum": "$3,000",
            "contracts": "9 Mini / 90 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 304,
            "daily": "None",
            "maximum": "$4,500",
            "contracts": "12 Mini / 120 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "method": "EOD trailing",
        "split": "Up to 90%",
        "consistency": "35%"
      },
      {
        "name": "EOD · 50% consistency",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/eod-challenge.html"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 173,
            "daily": "None",
            "maximum": "$2,000",
            "contracts": "5 Mini / 50 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 288,
            "daily": "None",
            "maximum": "$3,000",
            "contracts": "9 Mini / 90 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 400,
            "daily": "None",
            "maximum": "$4,500",
            "contracts": "12 Mini / 120 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "method": "EOD trailing",
        "split": "Up to 90%",
        "consistency": "50%"
      },
      {
        "name": "EOD · None consistency",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/eod-challenge.html"
        ],
        "sizes": [
          {
            "size": 50000,
            "price": 235,
            "daily": "None",
            "maximum": "$2,000",
            "contracts": "5 Mini / 50 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$3,000"
              }
            ]
          },
          {
            "size": 100000,
            "price": 473,
            "daily": "None",
            "maximum": "$3,000",
            "contracts": "9 Mini / 90 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$6,000"
              }
            ]
          },
          {
            "size": 150000,
            "price": 662,
            "daily": "None",
            "maximum": "$4,500",
            "contracts": "12 Mini / 120 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$9,000"
              }
            ]
          }
        ],
        "method": "EOD trailing",
        "split": "Up to 90%",
        "consistency": "None"
      },
      {
        "name": "Instant · 15% consistency",
        "market": "FUTURES",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/instant.html"
        ],
        "sizes": [
          {"size": 25000, "price": 313, "daily": "$500", "maximum": "$1,000", "contracts": "2 Mini / 20 Micro", "note": "First reward target 6%, subsequent cycles 5%. No daily limit option adds $79."},
          {"size": 50000, "price": 448, "daily": "$1,000", "maximum": "$2,000", "contracts": "4 Mini / 40 Micro", "note": "First reward target 6%, subsequent cycles 5%. No daily limit option adds $113."},
          {"size": 100000, "price": 605, "daily": "$1,500", "maximum": "$3,000", "contracts": "6 Mini / 60 Micro", "note": "First reward target 6%, subsequent cycles 5%. No daily limit option adds $146."},
          {"size": 150000, "price": 718, "daily": "$2,250", "maximum": "$4,500", "contracts": "8 Mini / 80 Micro", "note": "First reward target 6%, subsequent cycles 5%. No daily limit option adds $191."}
        ],
        "method": "EOD trailing",
        "split": "80%",
        "consistency": "15%"
      },
      {
        "name": "Instant · 20% consistency",
        "market": "FUTURES",
        "kind": "Instant",
        "phases": [
          {
            "name": "Funded",
            "target": "Not applicable"
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/instant.html"
        ],
        "sizes": [
          {"size": 25000, "price": 403, "daily": "$500", "maximum": "$1,000", "contracts": "2 Mini / 20 Micro", "note": "First reward target 6%, subsequent cycles 5%. No daily limit option adds $79."},
          {"size": 50000, "price": 582, "daily": "$1,000", "maximum": "$2,000", "contracts": "4 Mini / 40 Micro", "note": "First reward target 6%, subsequent cycles 5%. No daily limit option adds $113."},
          {"size": 100000, "price": 785, "daily": "$1,500", "maximum": "$3,000", "contracts": "6 Mini / 60 Micro", "note": "First reward target 6%, subsequent cycles 5%. No daily limit option adds $146."},
          {"size": 150000, "price": 943, "daily": "$2,250", "maximum": "$4,500", "contracts": "8 Mini / 80 Micro", "note": "First reward target 6%, subsequent cycles 5%. No daily limit option adds $191."}
        ],
        "method": "EOD trailing",
        "split": "80%",
        "consistency": "20%"
      },
      {
        "name": "GOAT Static · Daily limit",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/plans.html"
        ],
        "sizes": [
          {
            "size": 5000,
            "price": 98,
            "daily": "$150",
            "maximum": "$250",
            "contracts": "5 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$500"
              }
            ]
          },
          {
            "size": 10000,
            "price": 150,
            "daily": "$300",
            "maximum": "$500",
            "contracts": "10 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,000"
              }
            ]
          },
          {
            "size": 25000,
            "price": 350,
            "daily": "$625",
            "maximum": "$1,000",
            "contracts": "20 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$2,500"
              }
            ]
          }
        ],
        "method": "Static",
        "split": "90%",
        "consistency": "None"
      },
      {
        "name": "GOAT Static · No daily limit",
        "market": "FUTURES",
        "kind": "One-step",
        "phases": [
          {
            "name": "Phase 1",
            "target": null
          }
        ],
        "sources": [
          "https://goatfundedfutures.com/",
          "https://help.goatfundedfutures.com/plans.html"
        ],
        "sizes": [
          {
            "size": 5000,
            "price": 150,
            "daily": "None",
            "maximum": "$250",
            "contracts": "5 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$500"
              }
            ]
          },
          {
            "size": 10000,
            "price": 258,
            "daily": "None",
            "maximum": "$500",
            "contracts": "10 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$1,000"
              }
            ]
          },
          {
            "size": 25000,
            "price": 500,
            "daily": "None",
            "maximum": "$1,000",
            "contracts": "20 Micro",
            "phases": [
              {
                "name": "Phase 1",
                "target": "$2,500"
              }
            ]
          }
        ],
        "method": "Static",
        "split": "90%",
        "consistency": "None"
      }
    ]
  }
]
$library$;
BEGIN
  FOR f IN SELECT value FROM jsonb_array_elements(catalogue) LOOP
    firm := f->>'slug';
    IF f ? 'brand' THEN
      IF EXISTS (SELECT FROM "PropCatalogue" WHERE slug=firm) THEN CONTINUE; END IF;
      INSERT INTO "PropFirmDirectoryEntry"
        (id,"companyName",slug,markets,website,"logoUrl","sortOrder","updatedAt")
      VALUES ('library-'||firm,f->>'companyName',firm,
        ARRAY(SELECT jsonb_array_elements_text(f->'markets'))::"MarketCategory"[],
        f->>'website',f->>'logoUrl',(f->>'sortOrder')::integer,now())
      ON CONFLICT (slug) DO NOTHING;
      IF NOT EXISTS (SELECT FROM "PropFirmDirectoryEntry" WHERE slug=firm
        AND "companyName"=f->>'companyName' AND "isActive") THEN CONTINUE; END IF;
      INSERT INTO "PropCatalogue" (slug,brand,"checkedAt") VALUES (firm,f->'brand',checked);
    ELSIF firm='fundingpips' THEN
      UPDATE "PropCatalogue" SET "checkedAt"=checked WHERE slug=firm AND "checkedAt" IS NULL
        AND NOT EXISTS (SELECT FROM "PropMarket" WHERE "firmSlug"=firm);
      IF NOT FOUND THEN CONTINUE; END IF;
      UPDATE "PropFirmDirectoryEntry" SET "isActive"=true,"updatedAt"=now()
        WHERE slug=firm AND id='library-fundingpips' AND NOT "isActive";
    END IF;
    IF NOT EXISTS (SELECT FROM "PropCatalogue" WHERE slug=firm AND "checkedAt"<=checked)
      THEN CONTINUE; END IF;
    FOR p IN SELECT value FROM jsonb_array_elements(f->'models') LOOP
      INSERT INTO "PropMarket" (id,"firmSlug",market)
      VALUES (firm||':'||(p->>'market'),firm,(p->>'market')::"MarketCategory")
      ON CONFLICT ("firmSlug",market) DO NOTHING;
      SELECT id INTO STRICT mid FROM "PropMarket" WHERE "firmSlug"=firm AND market::text=p->>'market';
      UPDATE "PropFirmDirectoryEntry" SET markets=array_append(markets,(p->>'market')::"MarketCategory"),"updatedAt"=now()
        WHERE slug=firm AND NOT ((p->>'market')::"MarketCategory"=ANY(markets));
      pid := mid||':'||(p->>'name');
      INSERT INTO "PropProduct" (id,"marketId",name) VALUES (pid,mid,p->>'name')
        ON CONFLICT ("marketId",name) DO NOTHING;
      IF NOT FOUND AND NOT (firm='ftmo' AND p->>'name' LIKE 'FTMO Challenge:%') THEN CONTINUE; END IF;
      IF NOT EXISTS (SELECT FROM "PropProduct" WHERE id=pid AND "marketId"=mid) THEN CONTINUE; END IF;
      FOR v IN SELECT value FROM jsonb_array_elements(p->'sizes') LOOP
        vid := pid||':'||(v->>'size')||':USD';
        INSERT INTO "PropVariant" (id,"productId",size,currency)
          VALUES (vid,pid,(v->>'size')::integer,'USD') ON CONFLICT DO NOTHING;
        rev := 1;
        IF NOT FOUND THEN
          IF firm<>'ftmo' OR NOT EXISTS (SELECT FROM "PropSpecification" WHERE id=vid||':1'
            AND "variantId"=vid AND NOT (snapshot ? 'price'))
            OR EXISTS (SELECT FROM "PropSpecification" WHERE "variantId"=vid AND revision>1)
            THEN CONTINUE; END IF;
          rev := 2;
        END IF;
        INSERT INTO "PropSpecification" (id,"variantId",revision,"verifiedAt",snapshot)
          VALUES (vid||':'||rev,vid,rev,checked,(p-'sizes') || v || '{"currency":"USD"}'::jsonb);
      END LOOP;
    END LOOP;
    -- Supersede the unspecified Alpha One placeholder only after publishing its named alternatives.
    IF firm='alpha-capital-group' THEN
      UPDATE "PropVariant" v0 SET "retiredAt"=checked
        WHERE id='alpha-capital-group:CFD:Alpha One:5000:USD' AND "retiredAt" IS NULL
        AND NOT EXISTS (SELECT FROM "PropSpecification" WHERE "variantId"=v0.id AND revision>1)
        AND EXISTS (SELECT FROM "PropSpecification" WHERE id='alpha-capital-group:CFD:Alpha One 10%:5000:USD:1' AND "verifiedAt"=checked);
    END IF;
  END LOOP;
END $programmes$;
