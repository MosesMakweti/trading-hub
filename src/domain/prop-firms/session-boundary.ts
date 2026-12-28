// Compare wall-clock fields, not elapsed hours. A DST day may be 23 or 25 hours.
const clocks=new Map<string,Intl.DateTimeFormat>()
export function tradingDayKeyFor(date:Date,timezone:string|null,resetHour:number):string{
 const zone=timezone||"UTC"
 let clock=clocks.get(zone)
 if(!clock){
 try{clock=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"})}
 catch{return tradingDayKeyFor(date,"UTC",resetHour)}
 clocks.set(zone,clock)
 }
 const {year,month,day,hour,minute}=Object.fromEntries(clock.formatToParts(date).map(p=>[p.type,p.value]))
 return new Date(Date.UTC(+year,+month-1,+day-(+hour*60 + +minute<Math.round(resetHour*60)?1:0))).toISOString().slice(0,10)
}
/** True when two instants fall in the same trading-day bucket. */
export function isSameTradingDay(a: Date, b: Date, timezone: string | null, resetHour: number): boolean {
  return tradingDayKeyFor(a, timezone, resetHour) === tradingDayKeyFor(b, timezone, resetHour);
}

/** Groups items into trading-day buckets by a date accessor, preserving each
 *  bucket's items in original order. Used by daily-loss/consistency
 *  evaluators to sum one day's ledger entries or executions at a time. */
export function groupByTradingDay<T>(items: T[], dateOf: (item: T) => Date, timezone: string | null, resetHour: number): Map<string, T[]> {
  const buckets = new Map<string, T[]>();
  for (const item of items) {
    const key = tradingDayKeyFor(dateOf(item), timezone, resetHour);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(item);
    else buckets.set(key, [item]);
  }
  return buckets;
}
