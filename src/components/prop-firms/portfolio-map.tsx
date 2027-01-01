"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect,useRef, useState, type PointerEvent } from "react";
import { PropFirmLogo } from "./prop-firm-logo";
import { stages, totals, type PortfolioNode } from "@/domain/prop-firms/portfolio";
import "./portfolio.css";

type Point={x:number;y:number};
const rank=(n:PortfolioNode)=>stages.indexOf(n.stage);
const money=(value:number|null,currency:string)=>value==null?"—":currency+" "+value.toLocaleString("en-US",{maximumFractionDigits:2});
const fields={balance:"ACCOUNT BALANCE",pnl:"Trading P&L",paid:"Payouts received",evaluation:"Evaluation spending",net:"Net after expenses"} as const;
const keys=Object.keys(fields) as (keyof typeof fields)[];

function Account({node:n,match}:{node:PortfolioNode;match:boolean}){
  return <Link href={n.href} className="pm-account" data-match={match} title={n.name+" · "+n.model+" · "+n.status+" · "+n.phase}>
    <small>{n.stage} · {n.phase} · {n.market}</small>
    <strong>{n.name} ↗</strong>
    <span>{n.model} · {money(n.size,n.currency)}</span>
    <dl>
      <div><dt>Account balance</dt><dd>{money(n.balance,n.currency)}</dd></div>
      <div><dt>Trading P&L</dt><dd>{money(n.pnl,n.currency)}</dd></div>
      <div><dt>Balance room</dt><dd>{money(n.room,n.currency)}</dd></div>
      <div><dt>Paid out</dt><dd>{money(n.paid,n.currency)}</dd></div><div><dt>Risk</dt><dd data-risk={n.risk}>{n.risk.replaceAll("_"," ")}</dd></div>
      <div><dt>Target progress</dt><dd>{n.target==null?"—":n.target.toFixed(1)+"%"}</dd></div>
    </dl>
    {n.target!=null&&<progress aria-label="Profit target progress" value={Math.max(0,Math.min(n.target,100))} max={100}/>}
  </Link>
}

function layout(nodes:PortfolioNode[],collapsed:string[],positions:Record<string,Point>){
  const groups=new Map<string,PortfolioNode[]>();
  for(const node of nodes){
    if(!groups.has(node.firmId)) groups.set(node.firmId,[]);
    groups.get(node.firmId)!.push(node);
  }
  let y=24;
  return Array.from(groups,([id,items])=>{
    items.sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name));
    const closed=collapsed.includes(id);
    const height=Math.max(312,closed?0:Math.ceil(items.length/3)*304,185+totals(items).length*57);
    const parent=positions["firm:"+id]??{x:24,y};
    const children=closed?[]:items.map((n,i)=>({n,point:positions[n.id]??{x:366+316*(i%3),y:y+304*Math.floor(i/3)}}));
    y+=height+28;
    return {id,items,parent,children,closed};
  });
}

export function PortfolioMap({nodes,owner}:{nodes:PortfolioNode[];owner:string}){
  const router=useRouter();
  const [firm,setFirm]=useState(""),[market,setMarket]=useState(""),[stage,setStage]=useState(""),[search,setSearch]=useState("");
  const [manual,setManual]=useState(false),[list,setList]=useState(false);
  const [zoom,setZoom]=useState(1),[closed,setClosed]=useState<string[]>([]);
  const [positions,place]=useState<Record<string,Point>>({});
  const storage="prop-layout-v1:"+owner
  const [loaded,ready]=useState(false)
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{try{
      const saved=JSON.parse(localStorage.getItem(storage)??"null")
      if(saved?.positions&&Object.values<Point>(saved.positions).every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))){
        place(saved.positions);setManual(Boolean(saved.manual))
      }
    }catch{}
    ready(true)});return ()=>cancelAnimationFrame(frame)
  },[storage])
  useEffect(()=>{
    if(!loaded)return
    const save=()=>{try{localStorage.setItem(storage,JSON.stringify({manual,positions}))}catch{}}
    const timer=setTimeout(save,200)
    window.addEventListener("pagehide",save)
    return ()=>{clearTimeout(timer);window.removeEventListener("pagehide",save)}
  },[positions,manual,loaded,storage])
  const viewport=useRef<HTMLDivElement>(null);
  const drag=useRef<{id:string;point:Point;x:number;y:number}|null>(null);
  const fingers=useRef(new Map<number,Point>());
  const pinch=useRef(0);
  const shown=nodes.filter(n=>(!firm||firm===n.firmId)&&(!market||market===n.market)&&(!stage||stage===n.stage));
  const groups=layout(shown,closed,manual?positions:{});
  const points=groups.flatMap(g=>[g.parent,...g.children.map(c=>c.point)]);
  const width=Math.max(340,...points.map(p=>p.x+316));
  const height=Math.max(340,...groups.flatMap(g=>[g.parent.y+Math.max(320,200+totals(g.items).length*57),...g.children.map(c=>c.point.y+304)]));
  const query=search.trim().toLowerCase();
  const matches=(n:PortfolioNode)=>!!query&&[n.name,n.model,n.company].some(s=>s.toLowerCase().includes(query));
  function toggle(id:string){setClosed(prev=>prev.includes(id)?prev.filter(v=>v!==id):[...prev,id])}
  function scale(value:number){
    const z=Math.max(.35,Math.min(1.7,value));
    const el=viewport.current;
    if(el){
      const x=(el.scrollLeft+el.clientWidth/2)/zoom,y=(el.scrollTop+el.clientHeight/2)/zoom;
      requestAnimationFrame(()=>el.scrollTo(x*z-el.clientWidth/2,y*z-el.clientHeight/2));
    }
    setZoom(z);
  }
  function reset(){
    place({});setManual(false);setZoom(1);setClosed([]);viewport.current?.scrollTo(0,0);
  }
  function distance(){
    const [a,b]=Array.from(fingers.current.values());
    return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;
  }
  function start(e:PointerEvent<HTMLDivElement>){
    if(list||e.button!==0)return;
    const target=e.target as HTMLElement;
    if(!target.closest("[data-handle]")&&target.closest("a,button")&&e.pointerType!=="touch")return;
    fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.current.size>1){pinch.current=distance();drag.current=null;return}
    const id=target.closest<HTMLElement>("[data-handle]")?.dataset.handle??"";
    const point=id?{x:target.parentElement!.offsetLeft,y:target.parentElement!.offsetTop}:{x:e.currentTarget.scrollLeft,y:e.currentTarget.scrollTop};
    drag.current={id,point,x:e.clientX,y:e.clientY};
    if(id||!target.closest("a,button"))e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e:PointerEvent<HTMLDivElement>){
    if(!fingers.current.has(e.pointerId))return;
    fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.current.size===2){
      const next=distance();
      if(pinch.current)scale(zoom*next/pinch.current);
      pinch.current=next;return;
    }
    const d=drag.current;if(!d)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(Math.abs(dx)+Math.abs(dy)<5)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if(d.id)place(prev=>({...prev,[d.id]:{x:Math.max(0,d.point.x+dx/zoom),y:Math.max(0,d.point.y+dy/zoom)}}));
    else e.currentTarget.scrollTo(d.point.x-dx,d.point.y-dy);
  }
  function end(e:PointerEvent<HTMLDivElement>){fingers.current.delete(e.pointerId);drag.current=null}
  function handle(id:string,point:Point){
    return manual&&!list?<button data-handle={id} aria-label="Move node with arrow keys or drag" onKeyDown={e=>{
      if(!e.key.startsWith("Arrow"))return;
      e.preventDefault();
      const x=point.x+(e.key==="ArrowRight"?24:e.key==="ArrowLeft"?-24:0);
      const y=point.y+(e.key==="ArrowDown"?24:e.key==="ArrowUp"?-24:0);
      place(prev=>({...prev,[id]:{x:Math.max(0,x),y:Math.max(0,y)}}));
    }}>⠿</button>:null;
  }
  function find(){
    setClosed([]);
    requestAnimationFrame(()=>viewport.current?.querySelector<HTMLElement>('[data-match="true"]')?.focus());
  }
  if(!nodes.length)return <div className="pm-empty">Your map will appear when you add a prop firm account. <Link href="/prop-firms?view=accounts">Go to Accounts →</Link></div>;
  return <section className="pm" aria-label="Portfolio map">
    <div className="pm-tools">
      <input type="search" aria-label="Highlight accounts" placeholder="Find firm, account or model" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")find()}}/>
      <button disabled={!shown.some(matches)} onClick={find}>Find {query&&shown.filter(matches).length}</button>
      <select aria-label="Firm" value={firm} onChange={e=>setFirm(e.target.value)}><option value="">All firms</option>{Array.from(new Map(nodes.map(n=>[n.firmId,n.company])),([id,name])=><option key={id} value={id}>{name}</option>)}</select>
      <select aria-label="Market" value={market} onChange={e=>setMarket(e.target.value)}><option value="">All markets</option><option>CFD</option><option>FUTURES</option></select>
      <select aria-label="Status" value={stage} onChange={e=>setStage(e.target.value)}><option value="">All stages</option>{stages.map(s=><option key={s}>{s}</option>)}</select>
      <button onClick={()=>{setStage("");setMarket("");setFirm("");setSearch("")}}>Clear</button>
      <button onClick={()=>router.refresh()}>Refresh</button>
    </div>
    {totals(shown).map(t=><dl key={t.currency} className="pm-totals">{keys.map(k=><div key={k}><dt>{fields[k]}</dt><dd>{money(t[k],t.currency)}</dd></div>)}</dl>)}
    <p>Filtered accounts · Balances are programme values. Net deducts recorded account costs from paid payouts. A dash means incomplete data.</p>
    <div className="pm-tools">
      <button aria-pressed={list} onClick={()=>setList(!list)}>{list?"Show canvas":"Compact list"}</button>
      {!list&&<>
        <button aria-pressed={manual} onClick={()=>setManual(!manual)}>{manual?"Manual":"Automatic"}</button>
        <button aria-label="Zoom out" onClick={()=>scale(zoom-.1)}>−</button>
        <span>{Math.round(zoom*100)}%</span>
        <button aria-label="Zoom in" onClick={()=>scale(zoom+.1)}>+</button>
        <button onClick={()=>{setZoom(Math.min(1,(viewport.current?.clientWidth??width)/width,(viewport.current?.clientHeight??height)/height));viewport.current?.scrollTo(0,0)}}>Fit portfolio</button>
      </>}
      <button onClick={reset}>Reset layout</button>
    </div>
    {!shown.length?<p role="status">No matching accounts. Clear filters to restore the portfolio.</p>:
    <div className={list?"pm-list":"pm-viewport"} ref={viewport} tabIndex={0} aria-label="Firm branches" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <div style={list?undefined:{width:width*zoom,height:height*zoom,overflow:"hidden"}}>
      <div className="pm-world" style={list?undefined:{width,height,transform:"scale("+zoom+")"}}>
        {!list&&<svg aria-hidden width={width} height={height}>
          {groups.map(({id,parent,children})=>children.map(({n,point},i)=>{
            const x=parent.x+286,y=parent.y+52,a=point.x,b=point.y+40;
            const lane=point.y-12;
            const path=i%3===0||manual?"M"+x+" "+y+" C"+(x+48)+" "+y+" "+(a-48)+" "+b+" "+a+" "+b:
              "M"+x+" "+y+" H"+(x+26)+" V"+lane+" H"+(a-14)+" V"+b+" H"+a;
            return <g key={id+n.id}><path d={path}/><path d={"M"+(a-7)+" "+(b-4)+" l6 4 -6 4"}/></g>
          }))}
        </svg>}
        {groups.map(({id,parent,items,children,closed:folded})=>{
          const first=items[0];
          return <section key={id} aria-label={first.company}>
            <div className="pm-node pm-parent" style={{left:parent.x,top:parent.y,borderColor:first.accent??undefined}}>
              {handle("firm:"+id,parent)}
              <button aria-expanded={!folded} onClick={()=>toggle(id)}>
                <PropFirmLogo name={first.company} logoUrl={first.logo} accentColor={first.accent}/>
                <strong>{first.company}</strong><span>{folded?"+":"−"}</span>
              </button>
              <Link className="text-xs workspace-action" href={first.firmHref??first.href}>Open firm ↗</Link><small>{items.length} accounts · {stages.flatMap(s=>{
                const count=items.filter(n=>n.stage===s).length;return count?[count+" "+s]:[]
              }).join(" · ")}</small>
              {totals(items).map(t=><dl key={t.currency}>
                <div><dt>ACCOUNT BALANCE</dt><dd>{money(t.balance,t.currency)}</dd></div>
                <div><dt>All-time payouts</dt><dd>{money(t.paid,t.currency)}</dd></div>
              </dl>)}
            </div>
            {children.map(({point,n})=><div key={n.id} className="pm-node" style={{left:point.x,top:point.y,borderColor:n.accent??undefined}}>
              {handle(n.id,point)}<Account node={n} match={matches(n)}/>
            </div>)}
          </section>
        })}
      </div></div>
    </div>}
  </section>
}
