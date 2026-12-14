
const json = (statusCode, data) =>
  new Response(JSON.stringify(data), {
    status: statusCode,
    headers: { "Content-Type": "application/json" }
  });

function ema(values, period) {
  const multiplier = 2 / (period + 1);
  let result = values[0];

  for (let i = 1; i < values.length; i++) {
    result = values[i] * multiplier + result * (1 - multiplier);
  }
  return result;
}

function rsi(values, period = 14) {
  let gains = 0;
  let losses = 0;

  for (let i = values.length - period; i < values.length; i++) {
    const change = values[i] - values[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }

  if (losses === 0) return 100;
  const rs = (gains / period) / (losses / period);
  return 100 - (100 / (1 + rs));
}

export default async (request) => {
  if (request.method !== "POST") {
    return json(405, { error: "Use POST to scan the market." });
  }

  const apiKey = process.env.TWELVEDATA_API_KEY;

  if (!apiKey) {
    return json(503, {
      error: "Market data API key is missing. Configure TWELVEDATA_API_KEY in Netlify."
    });
  }

  try {
    const { market, interval } = await request.json();

    const allowedMarkets = ["XAU/USD", "EUR/USD", "GBP/USD", "USD/JPY"];
    const allowedIntervals = ["15min", "1h", "4h", "1day"];

    if (!allowedMarkets.includes(market) ||
        !allowedIntervals.includes(interval)) {
      return json(400, { error: "Invalid market or timeframe." });
    }

    const url = new URL("https://api.twelvedata.com/time_series");
    url.searchParams.set("symbol", market);
    url.searchParams.set("interval", interval);
    url.searchParams.set("outputsize", "100");
    url.searchParams.set("apikey", apiKey);

    const response = await fetch(url);
    const result = await response.json();

    if (!response.ok || result.status === "error" || !result.values) {
      return json(502, {
        error: result.message || "Could not retrieve market data. Check your API access."
      });
    }

    const candles = result.values.slice().reverse();
    const closes = candles.map(c => Number(c.close));
    const highs = candles.map(c => Number(c.high));
    const lows = candles.map(c => Number(c.low));

    if (closes.length < 55 || closes.some(v => !Number.isFinite(v))) {
      return json(502, { error: "Not enough valid candles for analysis." });
    }

    const lastPrice = closes[closes.length - 1];
    const ema20 = ema(closes, 20);
    const ema50 = ema(closes, 50);
    const rsiValue = rsi(closes);

    const recentHighs = highs.slice(-20);
    const recentLows = lows.slice(-20);
    const resistance = Math.max(...recentHighs);
    const support = Math.min(...recentLows);

    let bias = "WAIT";
    if (ema20 > ema50 && rsiValue > 50 && rsiValue < 70) bias = "BULLISH";
    if (ema20 < ema50 && rsiValue < 50 && rsiValue > 30) bias = "BEARISH";

    const reasons = [
      `EMA 20 is ${ema20 > ema50 ? "above" : "below"} EMA 50.`,
      `RSI (14) is ${rsiValue.toFixed(2)}.`,
      `Recent support is ${support.toFixed(5)}.`,
      `Recent resistance is ${resistance.toFixed(5)}.`
    ];

    return json(200, {
      bias,
      lastPrice: lastPrice.toFixed(5),
      rsi: rsiValue.toFixed(2),
      ema20: ema20.toFixed(5),
      ema50: ema50.toFixed(5),
      support: support.toFixed(5),
      resistance: resistance.toFixed(5),
      interval,
      reasons,
      summary: `The ${market} market currently shows a ${bias.toLowerCase()} technical bias on the ${interval} timeframe. This is based on recent candles, EMA and RSI. Wait for price-action confirmation.`,
      riskNote: "This is technical analysis, not a guaranteed trade signal. Verify the data and manage risk independently."
    });

  } catch (error) {
    return json(500, {
      error: "Scanner error: " + error.message
    });
  }
};
