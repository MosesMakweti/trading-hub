export function money(n: number | null, code = "USD") {
  if (n == null) return "—";
  if (!/^[a-z]{3}$/i.test(code)) return n.toLocaleString("en-US") + " " + code;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: code,
    currencyDisplay: code === "USD" ? "symbol" : "code",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
