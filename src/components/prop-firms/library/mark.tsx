import Image from "next/image";
import type { CSSProperties } from "react";
import type { Brand } from "@/domain/prop-firms/catalogue";
import type { Firm } from "@/server/services/prop-catalogue.service";

type Identity = { name:string; brand:Brand };

export function treatment({brand:b}:Identity){
  return {
    "--ink":b.text,"--tone":b.primary,"--glint":b.accent,"--bed":b.surface,
    "--edge":b.border,"--layer":b.secondary,"--angle":b.angle+"deg",
  } as CSSProperties;
}

export function Mark({firm,compact=false}:{firm:Identity;compact?:boolean}){
  const assets=firm.brand.assets.filter(a=>a.status!=="pending");
  const full=assets.find(a=>a.kind==="dark")??assets.find(a=>a.kind==="light");
  const icon=assets.find(a=>a.kind==="icon"||a.kind==="symbol");
  const asset=compact ? (icon??full) : (full??icon);
  return <span className="pf-mark">
    {asset&&<Image src={asset.path} width={asset===full?200:44} height={44} unoptimized
      className={asset===full?"pf-full "+(asset.kind==="light"?"bg-white rounded-lg p-2":""):"pf-icon"}
      alt={asset===full?firm.name:""}/>}
    {(!asset||asset!==full)&&<strong>{firm.name}</strong>}
  </span>;
}

export function Offer({offer}:{offer:Firm["offer"]}){
  if(!offer) return null;
  return <p><a href={offer.source} target="_blank" rel="noreferrer">{offer.description}</a>
    {" · Code "}<b>{offer.code}</b> · Ends {offer.expires.slice(0,10)}</p>;
}
