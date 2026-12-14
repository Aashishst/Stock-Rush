const portfolioValue = document.querySelector("#portfolio-value");
const quantityInput = document.querySelector("#share-quantity");
const tradeMessage = document.querySelector("#trade-message");
const startingSharePrice = 100.00;
const priceHistoryKey = "stock-rush-price-history";
const MIN_SHARE_PRICE = 25;
const CANDLE_DURATION = 5;
const PRICE_UPDATE_INTERVAL = 1000;

function loadPriceHistory() {
  const savedHistory = localStorage.getItem(priceHistoryKey)
  if (savedHistory === null) return [startingSharePrice];
  let parsedHistory;

  try {
    parsedHistory = JSON.parse(savedHistory);
  } catch {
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

  cashBalance += isBuying ? -orderTotal : orderTotal;
  sharesOwned += isBuying ? quantity : -quantity;

  portfolioValue.textContent = `$${cashBalance.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

  tradeMessage.textContent = `${isBuying ? "Bought" : "Sold"} ${quantity} + ${quantity === 1 ? "share" : "shares"} · ${sharesOwned} owned`;
  tradeMessage.className = `trade-message ${isBuying ? "bought" : "sold"}`;
});

function updatePriceDisplay(price) {
  document.getElementById("live-price").textContent = "$" + price.toFixed(2);
  const percentageChange = ((price - startingSharePrice) / startingSharePrice) * 100;
  const changeElement = document.getElementById("price-change");
  changeElement.textContent = (percentageChange >= 0 ? "=" : "") + percentageChange.toFixed(2) + "%";
  changeElement.style.color = percentageChange >= 0 ? "#16c784" : "#ea3943";

}

const chartContainer = document.getElementById("stock-chart");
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
    horzlines: {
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
    downColor: "#ea3943",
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
  const high = Math.max(open, close) + 0.05
  const low = Math.max(MIN_SHARE_PRICE, Math.min(open, close) - 0.05)

  const time = currentCandleTime - ((initialPrices.length - index) * CANDLE_DURATION)
  candleHistory.push({ time, open, low, close })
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
  const movement = (Math.random() - 0.05) * 0.3
  sharePrice = Math.max(MIN_SHARE_PRICE, sharePrice + movement);
  const now = Math.floor(Date.now() / 1000);
  const candleTime = Math.floor(now / CANDLE_DURATION) * CANDLE_DURATION;


  if (candleTime > currentCandle.time) {
    currentCandle = {
      time: candleTime,
      open: currentCandle.close,
      high: sharePrice,
      low: sharePrice,
      close: sharePrice
    }
  } else {
    currentCandle.high = Math.max(currentCandle.high, sharePrice)
    currentCandle.low = Math.min(currentCandle.low, sharePrice);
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