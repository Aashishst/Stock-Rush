const assetPathPrefix = "public/assets";

const portfolioValue = document.querySelector("#portfolio-value");
const quantityInput = document.querySelector("#share-quantity");
const tradeMessage = document.querySelector("#trade-message");

const sharePrice = 100.00;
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



const ctx = document.getElementById("stockChart");
const labels = [];
const prices = [];

for (let i = 0; i < 30; i++) {
  labels.push("");
  prices.push(sharePrice);
}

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
        }
      }
    },

    animation: {
      duration: 300
    }
  }
})