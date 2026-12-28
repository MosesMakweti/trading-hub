import Link from "next/link";
import { notFound } from "next/navigation";
import { library } from "@/server/services/prop-catalogue.service";
import { Briefing } from "@/components/prop-firms/library/briefing";
import { Mark, Offer, treatment } from "@/components/prop-firms/library/mark";
import "@/components/prop-firms/library/library.css";

export default async function FirmPage({params,searchParams}:{
  params:Promise<{slug:string}>;
  searchParams:Promise<{market?:string;model?:string;size?:string}>;
}){
  const {slug}=await params;
  const [firm]=await library(slug);
  if(!firm)notFound();
  return <div className="pf-lib mx-auto max-w-7xl">
    <nav className="pf-nav"><Link href="/prop-firms?view=library">← All firms</Link><Link href="/prop-firms?view=accounts">My accounts →</Link></nav>
    <header className="pf-brand pf-banner" style={treatment(firm)} data-pattern={firm.brand.pattern}>
      <div><h1><Mark firm={firm}/></h1>
        <p>{firm.products.length} documented models</p>
        <Offer offer={firm.offer}/>
      </div>
      {firm.website&&<a href={firm.website} target="_blank" rel="noreferrer">Official website ↗</a>}
    </header>
    {firm.products.length?<Briefing firm={firm} initial={await searchParams}/>:
      <div className="pf-panel"><h2>Product verification pending</h2>
        <p>Current availability and product terms have not been confirmed. Check the firm directly before purchasing.</p>
      </div>}
  </div>;
}
