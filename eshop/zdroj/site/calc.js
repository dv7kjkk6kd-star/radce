/* Unit economics + decision rules from "Zero to $1000/day" (Mark Builds Brands), in USD. Pure functions, tested by calc.test.js. */
function unit(i){ // i: {price, cost, ship, duty (share of product cost), fees, refunds (shares of price)}
  const cogs = i.cost + i.ship + i.cost * i.duty;
  const contrib = i.price * (1 - i.fees - i.refunds) - cogs;   // what one order leaves to pay for ads
  return {
    cogs, contrib,
    gross: i.price - cogs,
    markup: i.price / cogs,
    rule30: i.price - cogs >= 30,          // rule #1: at least $30 gross margin
    rule3x: i.price >= 3 * cogs - 1e-9,    // rule #2: price at least 3x COGS incl. shipping
    beCPA: contrib,
    beROAS: contrib > 0 ? i.price / contrib : Infinity,
  };
}
// net margin (share of revenue) at a given ROAS, before fixed monthly costs
const marginAt = (i, roas) => unit(i).contrib / i.price - 1 / roas;
// ROAS needed for a target net margin; Infinity when the product can't reach it
const roasFor = (i, m) => { const k = unit(i).contrib / i.price - m; return k > 0 ? 1 / k : Infinity; };
function day(i, revenue, roas, fixedMonth){
  const ads = revenue / roas, orders = revenue / i.price;
  const profit = orders * unit(i).contrib - ads - fixedMonth / 30;
  return { ads, orders, profit, month: profit * 30 };
}
// Section 8 rules. Returns {s: KILL|SCALE|WAIT|KEEP, why, p0}
function verdict(ad, u){
  const p0 = Math.exp(-ad.spend / u.beCPA); // chance a breakeven ad shows 0 sales after this spend (Poisson)
  if (ad.buys === 0) return ad.spend >= u.beCPA
    ? { s: 'KILL', why: 'utratila víc než breakeven CPA bez prodeje', p0 }
    : { s: 'WAIT', why: 'ještě neutratila breakeven CPA', p0 };
  const roas = ad.rev / ad.spend;
  if (roas < u.beROAS) return ad.spend >= 2 * u.beCPA
    ? { s: 'KILL', why: 'ROAS pod breakevenem', p0 }
    : { s: 'WAIT', why: 'pod breakevenem, ale málo dat', p0 };
  if (ad.buys >= 3 && roas >= 1.2 * u.beROAS) return { s: 'SCALE', why: 'nad breakevenem s rezervou, ≥ 3 prodeje', p0 };
  return { s: 'KEEP', why: 'nad breakevenem, sbírej data', p0 };
}
// chance of at least one winning product after testing n products with hit rate p
const pWin = (p, n) => 1 - (1 - p) ** n;
if (typeof module !== 'undefined') module.exports = { unit, marginAt, roasFor, day, verdict, pWin };
