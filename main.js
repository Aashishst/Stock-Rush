

const assetPathPrefix = "public/assets";

document.querySelector("#app").innerHTML = `
  <main class="stock-rush" data-node-id="8:2">
    <header class="site-header" data-node-id="9:2">
      <h1 data-node-id="10:14">Stock Rush</h1>
      <nav aria-label="Primary navigation">
        <a href="#awards" data-node-id="16:25">Awards</a>
        <a href="#leaderboards" data-node-id="14:22">Leaderboards</a>
      </nav>
    </header>

    <section class="trading-window" aria-label="Stock trading simulator">
      <div class="window-bar" data-node-id="10:10">
        <div class="window-controls" aria-hidden="true">
          <img src="${assetPathPrefix}/588f8.svg" alt="" data-node-id="10:15" />
          <img src="${assetPathPrefix}/b5b12.svg" alt="" data-node-id="10:16" />
          <img src="${assetPathPrefix}/b6af3.svg" alt="" data-node-id="10:18" />
        </div>
      </div>

      <div class="trading-body" data-node-id="10:11">
        <div class="chart-panel" data-node-id="16:27">
          <div class="chart-heading">
            <div>
              <p class="ticker">SRX / USD</p>
              <p class="live-price" id="live-price">$184.32</p>
            </div>
            <span class="price-change" id="price-change">+3.84%</span>
          </div>
          <div class="chart-wrap">
            <div class="chart-placeholder" role="img" aria-label="Chart placeholder">
              <span>CHART PLACEHOLDER</span>
              <small>Market data will appear here</small>
            </div>
          </div>
        </div>

        <aside class="trade-panel" aria-label="Trade controls" data-node-id="10:20">
          <div class="portfolio" data-node-id="13:21">
            <span>Portfolio</span>
            <strong id="portfolio-value">$10000</strong>
          </div>
          <div class="trade-content">
            <label for="share-quantity">Shares to trade</label>
            <div class="amount-input" data-node-id="16:29">
              <input id="share-quantity" type="number" min="1" step="1" value="1" />
              <span class="input-suffix">shares</span>
            </div>
            <p class="trade-message" id="trade-message" aria-live="polite">
              You own 0 shares
            </p>
            <div class="trade-actions">
              <button class="trade-button buy" type="button" data-action="buy" data-node-id="16:31">
                BUY
              </button>
              <button class="trade-button sell" type="button" data-action="sell" data-node-id="16:33">
                SELL
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  </main>
`;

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
