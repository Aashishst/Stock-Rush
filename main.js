const assetPathPrefix = "public/assets";

const portfolioValue = document.querySelector("#portfolio-value");
const quantityInput = document.querySelector("#share-quantity");
const tradeMessage = document.querySelector("#trade-message");

const sharePrice = 184.32;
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
