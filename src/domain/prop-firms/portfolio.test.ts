import { Decimal } from "decimal.js";
import { describe, expect, it } from "vitest";
import { lifecycle, riskSummary, totals, type PortfolioNode } from "./portfolio";

describe("portfolio read model",()=>{
  it("gives terminal status precedence over stage",()=>{
    expect(lifecycle("BREACHED","MASTER_FUNDED")).toBe("Failed");
    expect(lifecycle("PASSED","PHASE_2")).toBe("Completed");
    expect(lifecycle("ACTIVE","VERIFICATION")).toBe("Verification");
    expect(lifecycle("ACTIVE","PAYOUT_ELIGIBLE")).toBe("Funded");
  });
  it("distinguishes a trailing floor from a loss allowance",()=>{
    const result=riskSummary([{id:"1",ruleKey:"EOD_TRAILING_DRAWDOWN"},{id:"2",ruleKey:"MAX_TOTAL_LOSS"}],[
      {ruleId:"1",currentValue:new Decimal(49000),limitValue:new Decimal(48000),state:"SAFE",percentConsumed:50,detail:""},
      {ruleId:"2",currentValue:new Decimal(1750),limitValue:new Decimal(2000),state:"CRITICAL",percentConsumed:87.5,detail:""}
    ]);
    expect(result).toEqual({room:250,risk:"CRITICAL",target:null});
    expect(riskSummary([],[]).room).toBeNull();
  });
  it("counts each account once and separates currency and missing inputs",()=>{
    const a:PortfolioNode={id:"a",firmId:"f",name:"A",company:"Firm",logo:null,accent:null,model:"Custom",
      market:"CFD",stage:"Funded",phase:"Funded",status:"ACTIVE",currency:"USD",href:"/",size:5000,
      balance:5100,pnl:100,paid:80,costs:45,evaluation:35,target:null,room:null,risk:"UNAVAILABLE"};
    expect(totals([a,a,{...a,id:"b",currency:"EUR",costs:null,balance:null}])).toEqual([
      {currency:"USD",balance:5100,pnl:100,paid:80,net:35,evaluation:35},
      {currency:"EUR",balance:null,pnl:100,paid:80,net:null,evaluation:35}
    ]);
  });
});

it("separates foreign expenses from programme capital without a fictional exchange rate",()=>{
 const n:PortfolioNode={id:"one",firmId:"co",name:"A",company:"Firm",logo:null,accent:null,model:"One",
 market:"CFD",stage:"Evaluation",phase:"Phase 1",status:"ACTIVE",currency:"USD",href:"/",size:6000,
 balance:6100,pnl:100,paid:0,costs:50,evaluation:50,target:null,room:null,risk:"UNAVAILABLE",
 foreign:[{currency:"EUR",amount:12.5,category:"Platform"}]}
 const result=totals([n,n])
 expect(result[0].net).toBe(-50)
 expect(result[1]).toMatchObject({currency:"EUR",balance:null,pnl:null,net:-12.5})
 expect(lifecycle("SUSPENDED","MASTER_FUNDED")).toBe("Suspended")
})
