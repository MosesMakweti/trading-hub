"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { Listing } from "@/server/services/prop-catalogue.service";
import { matchesSize } from "@/domain/prop-firms/catalogue";
import { Mark, Offer, treatment } from "./mark";

export function Directory({firms}:{firms:Listing[]}){
  const [query,search]=useState("");
  const [market,setMarket]=useState("");
  const [type,setType]=useState("");
  const q=query.trim().toLowerCase();
  const featured=["fundednext","topstep","ftmo"];
  const hits=new Map<string,string>();
  const visible=firms.filter(f=>{
    const name=f.name.toLowerCase().includes(q);
    if(name&&!market&&!type)return true;
    for(const p of f.products){
      if(market&&p.market!==market)continue;
      const found=p.sizes.find(v=>
        (!type||v.kind===type||(type==="Funded"&&v.kind==="Instant")) &&
        (name||p.name.toLowerCase().includes(q)||matchesSize(v.size,q)));
      if(found){
        hits.set(f.slug,"?"+new URLSearchParams({market:p.market,model:p.name,size:String(found.size)}));
        return true;
      }
    }
    return false;
  });
  function clear(){search("");setMarket("");setType("")}
  function group(title:string,items:Listing[],style:string){
    if(!items.length)return null;
    return <section className={"pf-group "+style}>
      <h2>{title} <small>{items.length}</small></h2>
      <div className="pf-grid">{items.map(f=>{
        const count=f.products.length;
        const markets=[...new Set(f.products.map(p=>p.market==="CFD"?"CFD":"Futures"))];
        return <article key={f.slug} className="pf-brand" style={treatment(f)} data-pattern={f.brand.pattern}>
          <Link prefetch={false} href={"/prop-firms/library/"+f.slug+(hits.get(f.slug)??"")} aria-label={"Explore "+f.name}>
            <Mark firm={f} compact={style==="pf-directory"}/>
            <span className="pf-meta">{count?markets.join(" + ")+" · "+count+" model"+(count===1?"":"s"):"Product verification pending"}</span>
            {style==="pf-directory"?<ArrowUpRight size={16}/>:<span className="pf-cta">Explore products <ArrowUpRight size={16}/></span>}
          </Link>
          <Offer offer={f.offer}/>
          {f.offer&&f.destination&&<a href={f.destination} target="_blank" rel="sponsored noreferrer">Purchase via partner ↗</a>}
        </article>;
      })}</div>
    </section>;
  }
  return <>
    <div id="discover" className="pf-tools">
      <label><Search size={17}/><input type="search" aria-label="Search firms, models and account sizes"
        placeholder="Firm, model or size (e.g. 50k)" value={query} onChange={e=>search(e.target.value)}/></label>
      <select aria-label="Market" value={market} onChange={e=>setMarket(e.target.value)}>
        <option value="">All markets</option><option>CFD</option><option value="FUTURES">Futures</option>
      </select>
      <select aria-label="Programme" value={type} onChange={e=>setType(e.target.value)}>
        <option value="">All programmes</option>
        {["One-step","Two-step","Instant","Funded","Evaluation"].map(t=><option key={t}>{t}</option>)}
      </select>
      {(query||market||type)&&<button onClick={clear}><X size={14}/>Clear</button>}
    </div>
    <div className="pf-count" role="status">{visible.length} of {firms.length} firms · Filters cover documented programmes only</div>
    {group("Featured firms",featured.flatMap(s=>visible.filter(f=>f.slug===s&&f.products.length&&!f.offer)),"pf-feature")}
    {group("Partner offers",visible.filter(f=>f.offer),"pf-partner")}
    {group("Explore firms",visible.filter(f=>f.products.length&&!featured.includes(f.slug)&&!f.offer),"pf-directory")}
    {group("Research queue",visible.filter(f=>!f.products.length),"pf-directory")}
    {!visible.length&&<p className="pf-panel">{firms.length?"No matching firms. Try a wider search.":"No published profiles yet. Your existing accounts are still available."}</p>}
  </>;
}
