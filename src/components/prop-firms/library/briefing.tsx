"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, ArrowUpRight } from "lucide-react";
import { sections } from "@/domain/prop-firms/catalogue";
import type { Firm } from "@/server/services/prop-catalogue.service";
import { Mark, treatment } from "./mark";

type Size=Firm["products"][number]["sizes"][number];

function amount(v:Size,price=false){
  const n=price?v.spec.price:v.spec.size;
  return n==null?"Price unverified":n.toLocaleString("en-US",{
    style:"currency",currency:v.spec.currency,minimumFractionDigits:price?2:0,
  });
}
function phases(v:Size){
  const {phases,kind}=v.spec;
  if(kind==="Instant"||kind==="Funded")return "No evaluation";
  return phases.length ? phases.length+(phases.length===1?" phase":" phases"):"Phase count unverified";
}

export function Briefing({firm,initial}:{
  firm:Firm; initial:{market?:string;model?:string;size?:string};
}){
  const [selected,choose]=useState(firm.products.find(p=>p.name===initial.model&&p.market===initial.market)??firm.products[0]);
  const [size,pick]=useState(selected.sizes.find(v=>String(v.spec.size)===initial.size)??selected.sizes[0]);
  const reduce=useReducedMotion();
  const s=size.spec;
  function select(p:typeof selected){choose(p);pick(p.sizes[0])}
  const markets=[...new Set(firm.products.map(p=>p.market))];
  return <div className="pf-detail" style={treatment(firm)}>
    <div className="pf-choice">
      <div className="pf-line" role="group" aria-label="Market">
        {markets.map(m=><button key={m} aria-pressed={selected.market===m}
          onClick={()=>select(firm.products.find(p=>p.market===m)!)}>
          {m==="CFD"?m:"Futures"}
        </button>)}
      </div>
      <h2>Choose a programme</h2>
      <div className="pf-line" role="group" aria-label="Programme">
        {firm.products.filter(p=>p.market===selected.market).map(p=>
          <button key={p.id} aria-pressed={selected.id===p.id} onClick={()=>select(p)}>{p.name}</button>)}
      </div>
      <h2>Account size <small>{s.kind} · {phases(size)}</small></h2>
      <div className="pf-sizes">
        {selected.sizes.map(v=><button aria-pressed={size.id===v.id} key={v.id} onClick={()=>pick(v)}>
          <strong>{amount(v)} {v.id===size.id&&<Check size={16}/>}</strong>
          <span>{amount(v,true)} {v.spec.billing}</span>
          <span>Target <b>{v.spec.phases.map(p=>p.target??"—").join(" → ")||"—"}</b></span>
          <span>Daily loss <b>{v.spec.daily??"—"}</b></span>
          <span>Max loss <b>{v.spec.maximum??"—"}</b></span>
        </button>)}
      </div>
      <p>List prices in {s.currency}. Confirm checkout terms, regional availability and fees. A dash indicates unverified information.</p>
      <a className="pf-jump" href="#brief">Read {amount(size)} briefing ↓</a>
    </div>
    <motion.article id="brief" className="pf-panel pf-brief" key={size.id}
      initial={reduce?false:{opacity:0.65,y:4}} animate={{opacity:1,y:0}} transition={{duration:0.16}}>
      <div className="pf-brand pf-ticket" data-pattern={firm.brand.pattern}><Mark firm={firm}/>
        <span>{selected.market} / {selected.name}</span>
        <h2 aria-live="polite">{amount(size)} <small>{amount(size,true)} {s.billing}</small></h2>
      </div>
      {s.note&&<p className="pf-note">{s.note}</p>}
      <div className="pf-targets">{s.phases.map(p=><div key={p.name}>{p.name} target<strong>{p.target??"Unverified"}</strong></div>)}</div>
      {Object.entries(sections).map(([title,fields],i)=><details key={title} open={i===1}>
        <summary>{title}<ChevronDown size={16}/></summary>
        <dl>{Object.entries(fields).map(([key,label])=>{
          const value=s[key as keyof typeof s];
          return <div key={key}><dt>{label}</dt>
            <dd>{typeof value==="boolean"?(value?"Yes":"No"):typeof value==="string"?value:"—"}</dd>
          </div>;
        })}</dl>
      </details>)}
      {s.rules?.map((r,i)=><details key={i}><summary>{r.phase} · {r.label}<ChevronDown size={16}/></summary>
        <p>{r.value??r.status}</p>
        <p>{[r.method,r.basis,r.reset,r.openPositions==null?null:r.openPositions?"Open positions included":"Closed only",
          r.dynamic==null?null:r.dynamic?"Dynamic":"Static",r.effective].filter(Boolean).join(" · ")}</p>
        <a href={r.source} target="_blank" rel="noreferrer">Checked {r.verified} ↗</a>
      </details>)}
      <footer>Sources checked {size.verified} · Revision {size.revision}{size.effective&&" · Effective "+size.effective}
        {s.sources.map(url=><a key={url} href={url} target="_blank" rel="noreferrer">
          {new URL(url).pathname.split("/").filter(Boolean).pop()?.replace(/^\d+-/,"").replaceAll("-"," ")||firm.name}
          <ArrowUpRight size={13}/>
        </a>)}
      </footer>
      <div className="pf-line">
        <button disabled>Log evaluation</button>
        {size.purchase?<a className="pf-primary" href={size.purchase} target="_blank" rel="sponsored noreferrer">Purchase evaluation ↗</a>:<button disabled>Purchase evaluation</button>}
      </div>
      <p>Catalogue logging is reserved for Phase 2. {size.purchase?"Purchase links are affiliate links.":"No affiliate link configured."}</p>
    </motion.article>
  </div>;
}
