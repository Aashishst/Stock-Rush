const portfolioValue = document.querySelector("#portfolio-value");
const quantityInput = document.querySelector("#share-quantity");
const tradeMessage = document.querySelector("#trade-message");
const resetBtn = document.querySelector("#reset");
const startingSharePrice = 100.00;
const priceHistoryKey = "stock-rush-price-history";
const MIN_SHARE_PRICE = 25;
const CANDLE_DURATION = 5;
const PRICE_UPDATE_INTERVAL = 1000;
const CANDLE_WICK_EXTENSION = 1.5;

function loadPriceHistory() {
  const savedHistory = localStorage.getItem(priceHistoryKey)
  if (savedHistory === null) return [startingSharePrice];
  let parsedHistory;

  try {
    parsedHistory = JSON.parse(savedHistory);
  } catch (error) {
    console.error("Saved stock history is unreadable.", error)
  }

  if (!Array.isArray(parsedHistory) || parsedHistory.length == 0 || !parsedHistory.every(price => Number.isFinite(price) && price >= MIN_SHARE_PRICE)) {
    console.error("Saved stock history is invalid");
    return [startingSharePrice]
  }

  return parsedHistory.slice(-50);
}

const initialPrices = loadPriceHistory();
let sharePrice = initialPrices[initialPrices.length - 1];
let cashBalance = 10000;
let sharesOwned = 0;
let totalCostBasis = 0;

document.querySelector(".trade-actions").addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const quantity = Number(quantityInput.value);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    tradeMessage.textContent = "Enter a whole number of shares"
    return;
  }

  const isBuying = button.dataset.action === "buy";
  const orderTotal = quantity * sharePrice;

  if (isBuying && orderTotal > cashBalance) {
    tradeMessage.textContent = "Not enough funds";
    return;
  }
  if (!isBuying && quantity > sharesOwned) {
    tradeMessage.textContent = `You only own ${sharesOwned} shares`;
    return;
  }

  if (isBuying) {
    totalCostBasis += orderTotal;
  } else {
    const averageCostPerShare = totalCostBasis / sharesOwned;
    totalCostBasis -= averageCostPerShare * quantity;
    if (quantity === sharesOwned) totalCostBasis = 0;
  }

  cashBalance += isBuying ? -orderTotal : orderTotal;
  sharesOwned += isBuying ? quantity : -quantity;

  portfolioValue.textContent = `$${cashBalance.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

  tradeMessage.textContent = `${isBuying ? "Bought" : "Sold"} ${quantity} + ${quantity === 1 ? "share" : "shares"} · ${sharesOwned} owned`;
  tradeMessage.className = `trade-message ${isBuying ? "bought" : "sold"}`;
  updatePriceDisplay(sharePrice);
});

function updatePriceDisplay(price) {
  document.getElementById("live-price").textContent = "$" + price.toFixed(2);
  const percentageChange = sharesOwned > 0
    ? ((price * sharesOwned - totalCostBasis) / totalCostBasis) * 100
    : 0;
  const changeElement = document.getElementById("price-change");
  changeElement.textContent = percentageChange.toFixed(2) + "%";
  changeElement.style.color = sharesOwned === 0
    ? "#a1a1aa"
    : percentageChange >= 0 ? "#16c784" : "#ea3943";

}

const chartContainer = document.getElementById("stockChart");
const chart = LightweightCharts.createChart(chartContainer, {
  width: chartContainer.clientWidth,
  height: chartContainer.clientHeight,

  layout: {
    background: {
      type: "solid",
      color: "#111318"
    },
    textColor: "#a1a1aa"
  },

  grid: {
    vertLines: {
      color: "#252832"
    },
    horzLines: {
      color: "#252832"
    }
  },

  rightPriceScale: {
    borderColor: "#30343d"
  },

  timeScale: {
    borderColor: "#30343d",
    timeVisible: true,
    secondsVisible: false
  },

  crosshair: {
    mode: LightweightCharts.CrosshairMode.Normal
  }
});

const candleSeries = chart.addSeries(
  LightweightCharts.CandlestickSeries,
  {
    upColor: "#16c784",
    downColor: "#ea3943",
    borderUpColor: "#16c784",
    wickUpColor: "#16c784",
    wickDownColor: "#ea3943"
  }
);

const candleHistory = [];
const currentTime = Math.floor(Date.now() / 1000);
const currentCandleTime = Math.floor(currentTime / CANDLE_DURATION) * CANDLE_DURATION
let previousClose = startingSharePrice;
initialPrices.forEach((price, index) => {
  const open = previousClose;
  const close = price;
  const high = Math.max(open, close) + CANDLE_WICK_EXTENSION;
  const low = Math.max(MIN_SHARE_PRICE, Math.min(open, close) - CANDLE_WICK_EXTENSION);

  const time = currentCandleTime - ((initialPrices.length - index) * CANDLE_DURATION)
  candleHistory.push({ time, open, high, low, close })
  previousClose = close;
})

candleSeries.setData(candleHistory);
let currentCandle = {
  time: currentCandleTime,
  open: sharePrice,
  high: sharePrice,
  low: sharePrice,
  close: sharePrice
}
candleSeries.update(currentCandle);
chart.timeScale().fitContent();

function simulateStockMovement() {
  const movement = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random())
  sharePrice = Math.max(MIN_SHARE_PRICE, sharePrice + movement);
  const now = Math.floor(Date.now() / 1000);
  const candleTime = Math.floor(now / CANDLE_DURATION) * CANDLE_DURATION;


  if (candleTime > currentCandle.time) {
    currentCandle = {
      time: candleTime,
      open: currentCandle.close,
      high: sharePrice + CANDLE_WICK_EXTENSION,
      low: Math.max(MIN_SHARE_PRICE, sharePrice - CANDLE_WICK_EXTENSION),
      close: sharePrice
    }
  } else {
    currentCandle.high = Math.max(currentCandle.high, sharePrice + CANDLE_WICK_EXTENSION)
    currentCandle.low = Math.min(currentCandle.low, Math.max(MIN_SHARE_PRICE, sharePrice - CANDLE_WICK_EXTENSION));
    currentCandle.close = sharePrice;
  }

  candleSeries.update(currentCandle);
  updatePriceDisplay(sharePrice);

  initialPrices.push(sharePrice);
  if (initialPrices.length > 50) {
    initialPrices.shift();
  }

  localStorage.setItem(priceHistoryKey, JSON.stringify(initialPrices))

}

updatePriceDisplay(sharePrice);
setInterval(simulateStockMovement, PRICE_UPDATE_INTERVAL);

window.addEventListener("resize", () => {
  chart.applyOptions({
    width: chartContainer.clientWidth
  })
})

resetBtn.addEventListener("click", () => {
  sharePrice = startingSharePrice;
  initialPrices.length = 0
  initialPrices.push(startingSharePrice);
  localStorage.removeItem(priceHistoryKey);

  const resetCandle = {
    time: Math.floor(Date.now() / 1000 / CANDLE_DURATION) * CANDLE_DURATION,
    open: startingSharePrice,
    high: startingSharePrice,
    low: startingSharePrice,
    close: startingSharePrice
  };

  candleSeries.setData([resetCandle]);
  currentCandle = resetCandle
  updatePriceDisplay(sharePrice);
  chart.timeScale().fitContent();
});


