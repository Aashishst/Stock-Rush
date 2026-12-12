const assetPathPrefix = "public/assets";

const portfolioValue = document.querySelector("#portfolio-value");
const quantityInput = document.querySelector("#share-quantity");
const tradeMessage = document.querySelector("#trade-message");

const startingSharePrice = 100.00;
const priceHistoryKey = "stock-rush-price-history";

function loadPriceHistory() {
  const savedHistory = localStorage.getItem(priceHistoryKey);
  if (savedHistory === null) return [startingSharePrice];

  let parsedHistory;
  try {
    parsedHistory = JSON.parse(savedHistory);
  } catch (error) {
    console.error("Saved stock price history is unreadable; resetting it.", error);
    return [startingSharePrice];
  }

  if (
    !Array.isArray(parsedHistory) ||
    parsedHistory.length === 0 ||
    !parsedHistory.every((price) => Number.isFinite(price) && price >= 25)
  ) {
    console.error("Saved stock price history is invalid; resetting it.");
    return [startingSharePrice];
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
    tradeMessage.textContent = "Enter a whole number of shares";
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
    maximumFractionDigits: 2,
  })}`;
  tradeMessage.textContent = `${isBuying ? "Bought" : "Sold"} ${quantity} ${quantity === 1 ? "share" : "shares"} · ${sharesOwned} owned`;
  tradeMessage.className = `trade-message ${isBuying ? "bought" : "sold"}`;
});

function updatePriceDisplay(price) {
  document.getElementById("live-price").textContent =
    "$" + price.toFixed(2);

  const percentageChange =
    ((price - startingSharePrice) / startingSharePrice) * 100;
  const changeElement = document.getElementById("price-change");
  changeElement.textContent =
    (percentageChange >= 0 ? "+" : "") +
    percentageChange.toFixed(2) + "%";
  changeElement.style.color =
    percentageChange >= 0 ? "#16c784" : "#ea3943";
}

function updateStockChart(newPrice) {
  stockChart.data.labels.push("");
  stockChart.data.datasets[0].data.push(newPrice);

  if (stockChart.data.labels.length > 50) {
    stockChart.data.labels.shift();
    stockChart.data.datasets[0].data.shift();
  }

  stockChart.update();
  localStorage.setItem(
    priceHistoryKey,
    JSON.stringify(stockChart.data.datasets[0].data),
  );
  updatePriceDisplay(newPrice);
}

function simulateStockMovement() {
  const direction = Math.random() < 0.5 ? -1 : 1;
  const movement = direction * (1 + Math.random() * 1.5);
  sharePrice += movement;
  sharePrice = Math.max(25, sharePrice);
  updateStockChart(sharePrice);
}

const ctx = document.getElementById("stockChart");
const labels = initialPrices.map(() => "");
const prices = initialPrices.slice();

const stockChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: labels,
    datasets: [{
      label: "SRX / USD",
      data: prices,
      borderColor: "#16c784",
      backgroundColor: "rgba(2, 199, 132, 0.12)",
      borderWidth: 2,
      fill: true,
      tension: 0.3,
      pointRadius: 0,
      pointHoverRadius: 5

    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false
      }
    },

    scales: {
      x: {
        display: false
      },

      y: {
        position: "right",
        grid: {
          color: "rgba(150, 150,150, 0.12)"
        },
        ticks: {
          maxTicksLimit: 5,
          precision: 0,
          callback: (value) => "$" + Number(value).toFixed(0)
        }
      }
    },

    animation: {
      duration: 300
    }
  }
})

updatePriceDisplay(sharePrice);
setInterval(simulateStockMovement, 2000);