// StockTracker Pro - Modern Interactive Financial Dashboard
class StockTrackerApp {
    constructor() {
        // Initialize data from provided JSON
        this.portfolioData = [
            {
                symbol: "AAPL",
                name: "Apple Inc.",
                shares: 50,
                avgPrice: 180.25,
                currentPrice: 192.45,
                change: 2.15,
                changePercent: 1.13,
                marketCap: "2.98T",
                sector: "Technology"
            },
            {
                symbol: "GOOGL", 
                name: "Alphabet Inc.",
                shares: 25,
                avgPrice: 145.80,
                currentPrice: 156.22,
                change: -1.85,
                changePercent: -1.17,
                marketCap: "1.95T",
                sector: "Technology"
            },
            {
                symbol: "MSFT",
                name: "Microsoft Corp.",
                shares: 40,
                avgPrice: 340.50,
                currentPrice: 361.75,
                change: 4.25,
                changePercent: 1.19,
                marketCap: "2.68T", 
                sector: "Technology"
            },
            {
                symbol: "TSLA",
                name: "Tesla Inc.",
                shares: 30,
                avgPrice: 245.80,
                currentPrice: 228.90,
                change: -8.15,
                changePercent: -3.44,
                marketCap: "729B",
                sector: "Automotive"
            },
            {
                symbol: "NVDA",
                name: "NVIDIA Corp.",
                shares: 15,
                avgPrice: 485.20,
                currentPrice: 521.30,
                change: 12.45,
                changePercent: 2.45,
                marketCap: "1.28T",
                sector: "Technology"
            }
        ];

        this.watchlistData = [
            {
                symbol: "AMZN",
                name: "Amazon.com Inc.",
                currentPrice: 163.47,
                change: 2.89,
                changePercent: 1.80,
                marketCap: "1.68T",
                sector: "E-commerce"
            },
            {
                symbol: "META",
                name: "Meta Platforms",
                currentPrice: 487.35,
                change: -5.22,
                changePercent: -1.06,
                marketCap: "1.23T",
                sector: "Technology"
            }
        ];

        this.alertsData = [
            {
                id: 1,
                symbol: "AAPL",
                type: "price_above",
                value: 195.00,
                active: true
            },
            {
                id: 2,
                symbol: "TSLA", 
                type: "price_below",
                value: 220.00,
                active: true
            },
            {
                id: 3,
                symbol: "NVDA",
                type: "percent_change",
                value: 3.0,
                active: true
            }
        ];

        this.notifications = [];
        this.charts = {};
        this.priceUpdateInterval = null;
        this.currentTab = 'portfolio';

        // Ensure DOM is loaded before initializing
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        this.setupEventListeners();
        this.startRealTimeClock();
        this.startPriceUpdates();
        this.updatePortfolioOverview();
        this.renderHoldings();
        this.renderWatchlist();
        this.renderAlerts();
        this.renderNotifications();
        this.populateAlertSymbols();
        
        // Initialize charts after a short delay to ensure canvas elements are ready
        setTimeout(() => {
            if (this.currentTab === 'charts') {
                this.initializeCharts();
            }
        }, 100);
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Modal controls
        this.setupModalControls();

        // Form submissions
        const addStockForm = document.getElementById('addStockForm');
        if (addStockForm) {
            addStockForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addStock();
            });
        }

        const createAlertForm = document.getElementById('createAlertForm');
        if (createAlertForm) {
            createAlertForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createAlert();
            });
        }

        // Action buttons
        const addStockBtn = document.getElementById('addStockBtn');
        if (addStockBtn) {
            addStockBtn.addEventListener('click', () => {
                this.showModal('addStockModal');
            });
        }

        const addWatchBtn = document.getElementById('addWatchBtn');
        if (addWatchBtn) {
            addWatchBtn.addEventListener('click', () => {
                this.addToWatchlist();
            });
        }

        const createAlertBtn = document.getElementById('createAlertBtn');
        if (createAlertBtn) {
            createAlertBtn.addEventListener('click', () => {
                this.showModal('createAlertModal');
            });
        }

        // Settings button
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                this.showToast('Settings panel coming soon!', 'info');
            });
        }
    }

    setupModalControls() {
        // Add Stock Modal
        const modalClose = document.getElementById('modalClose');
        if (modalClose) {
            modalClose.addEventListener('click', () => {
                this.hideModal('addStockModal');
            });
        }

        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.hideModal('addStockModal');
            });
        }

        // Alert Modal
        const alertModalClose = document.getElementById('alertModalClose');
        if (alertModalClose) {
            alertModalClose.addEventListener('click', () => {
                this.hideModal('createAlertModal');
            });
        }

        const alertCancelBtn = document.getElementById('alertCancelBtn');
        if (alertCancelBtn) {
            alertCancelBtn.addEventListener('click', () => {
                this.hideModal('createAlertModal');
            });
        }

        // Close modals on backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal.id);
                }
            });
        });
    }

    startRealTimeClock() {
        const updateClock = () => {
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-US', {
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            const timeElement = document.getElementById('liveTime');
            if (timeElement) {
                timeElement.textContent = `${timeString} EST`;
            }
        };

        updateClock();
        setInterval(updateClock, 1000);
    }

    startPriceUpdates() {
        this.priceUpdateInterval = setInterval(() => {
            this.simulatePriceUpdates();
        }, 3000);
    }

    simulatePriceUpdates() {
        // Simulate real-time price updates
        this.portfolioData.forEach(stock => {
            const changePercent = (Math.random() - 0.5) * 0.02; // ±1% change
            const priceChange = stock.currentPrice * changePercent;
            
            stock.currentPrice = Math.max(0.01, stock.currentPrice + priceChange);
            stock.change = stock.currentPrice - (stock.currentPrice - stock.change - priceChange);
            stock.changePercent = ((stock.currentPrice - (stock.currentPrice - stock.change)) / (stock.currentPrice - stock.change)) * 100;
        });

        this.watchlistData.forEach(stock => {
            const changePercent = (Math.random() - 0.5) * 0.02;
            const priceChange = stock.currentPrice * changePercent;
            
            stock.currentPrice = Math.max(0.01, stock.currentPrice + priceChange);
            stock.change = stock.currentPrice - (stock.currentPrice - stock.change - priceChange);
            stock.changePercent = ((stock.currentPrice - (stock.currentPrice - stock.change)) / (stock.currentPrice - stock.change)) * 100;
        });

        this.updatePortfolioOverview();
        this.renderHoldings();
        this.renderWatchlist();
        this.checkAlerts();
        this.updateCharts();
    }

    updatePortfolioOverview() {
        let totalValue = 0;
        let totalCost = 0;
        let todaysPL = 0;
        let bestPerformer = null;
        let bestPerformance = -Infinity;

        this.portfolioData.forEach(stock => {
            const position = stock.shares * stock.currentPrice;
            const cost = stock.shares * stock.avgPrice;
            const dayChange = stock.shares * stock.change;

            totalValue += position;
            totalCost += cost;
            todaysPL += dayChange;

            if (stock.changePercent > bestPerformance) {
                bestPerformance = stock.changePercent;
                bestPerformer = stock;
            }
        });

        const totalGainLoss = totalValue - totalCost;
        const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;
        const todaysChangePercent = todaysPL > 0 ? (todaysPL / (totalValue - todaysPL)) * 100 : (todaysPL / totalValue) * 100;

        // Update header
        const totalPortfolioValue = document.getElementById('totalPortfolioValue');
        if (totalPortfolioValue) {
            totalPortfolioValue.textContent = this.formatCurrency(totalValue);
        }
        
        const totalChangeEl = document.getElementById('totalPortfolioChange');
        if (totalChangeEl) {
            totalChangeEl.textContent = `${totalGainLossPercent >= 0 ? '+' : ''}${totalGainLossPercent.toFixed(2)}%`;
            totalChangeEl.className = `change ${totalGainLossPercent >= 0 ? 'positive' : 'negative'}`;
        }

        // Update overview cards
        const overviewTotalValue = document.getElementById('overviewTotalValue');
        if (overviewTotalValue) {
            overviewTotalValue.textContent = this.formatCurrency(totalValue);
        }
        
        const overviewChangeEl = document.getElementById('overviewTotalChange');
        if (overviewChangeEl) {
            overviewChangeEl.textContent = `${totalGainLossPercent >= 0 ? '+' : ''}${totalGainLossPercent.toFixed(2)}%`;
            overviewChangeEl.className = `card-change ${totalGainLossPercent >= 0 ? 'positive' : 'negative'}`;
        }

        const todaysPLEl = document.getElementById('todaysPL');
        if (todaysPLEl) {
            todaysPLEl.textContent = this.formatCurrency(todaysPL);
        }
        
        const todaysChangeEl = document.getElementById('todaysChange');
        if (todaysChangeEl) {
            todaysChangeEl.textContent = `${todaysChangePercent >= 0 ? '+' : ''}${todaysChangePercent.toFixed(2)}%`;
            todaysChangeEl.className = `card-change ${todaysChangePercent >= 0 ? 'positive' : 'negative'}`;
        }

        const totalHoldingsEl = document.getElementById('totalHoldings');
        if (totalHoldingsEl) {
            totalHoldingsEl.textContent = this.portfolioData.length;
        }

        if (bestPerformer) {
            const bestPerformerEl = document.getElementById('bestPerformer');
            if (bestPerformerEl) {
                bestPerformerEl.textContent = bestPerformer.symbol;
            }
            
            const bestChangeEl = document.getElementById('bestPerformerChange');
            if (bestChangeEl) {
                bestChangeEl.textContent = `+${bestPerformance.toFixed(2)}%`;
                bestChangeEl.className = 'card-change positive';
            }
        }
    }

    renderHoldings() {
        const container = document.getElementById('holdingsList');
        if (!container) return;
        
        container.innerHTML = '';

        this.portfolioData.forEach((stock, index) => {
            const position = stock.shares * stock.currentPrice;
            const gainLoss = position - (stock.shares * stock.avgPrice);

            const holdingEl = document.createElement('div');
            holdingEl.className = 'holding-item';
            holdingEl.innerHTML = `
                <div class="stock-info">
                    <div class="stock-symbol" onclick="app.showStockDetails(${index})" style="cursor: pointer;">${stock.symbol}</div>
                    <div class="stock-name">${stock.name}</div>
                </div>
                <div class="price">$${stock.currentPrice.toFixed(2)}</div>
                <div class="shares">${stock.shares}</div>
                <div class="value">${this.formatCurrency(position)}</div>
                <div class="change">
                    <div class="change-amount ${stock.change >= 0 ? 'positive' : 'negative'}">
                        ${stock.change >= 0 ? '+' : ''}${this.formatCurrency(stock.change)}
                    </div>
                    <div class="change-percent ${stock.changePercent >= 0 ? 'positive' : 'negative'}">
                        ${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%
                    </div>
                </div>
                <div class="stock-actions">
                    <button class="action-btn edit-btn" onclick="app.editStock(${index})" title="Edit Position">✏️</button>
                    <button class="action-btn delete-btn" onclick="app.deleteStock(${index})" title="Remove Stock">🗑️</button>
                </div>
            `;
            container.appendChild(holdingEl);
        });
    }

    renderWatchlist() {
        const container = document.getElementById('watchlistList');
        if (!container) return;
        
        container.innerHTML = '';

        this.watchlistData.forEach((stock, index) => {
            const watchEl = document.createElement('div');
            watchEl.className = 'watchlist-item';
            watchEl.innerHTML = `
                <div class="watchlist-info">
                    <div class="stock-info">
                        <div class="stock-symbol">${stock.symbol}</div>
                        <div class="stock-name">${stock.name}</div>
                    </div>
                </div>
                <div class="watchlist-price">
                    <div class="price">$${stock.currentPrice.toFixed(2)}</div>
                    <div class="change-percent ${stock.changePercent >= 0 ? 'positive' : 'negative'}">
                        ${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%
                    </div>
                </div>
                <button class="add-to-portfolio-btn" onclick="app.moveToPortfolio(${index})">
                    Add to Portfolio
                </button>
            `;
            container.appendChild(watchEl);
        });
    }

    renderAlerts() {
        const container = document.getElementById('alertsList');
        if (!container) return;
        
        container.innerHTML = '';

        this.alertsData.forEach((alert, index) => {
            const alertEl = document.createElement('div');
            alertEl.className = 'alert-item';
            
            let description = '';
            if (alert.type === 'price_above') {
                description = `Alert when ${alert.symbol} price goes above $${alert.value}`;
            } else if (alert.type === 'price_below') {
                description = `Alert when ${alert.symbol} price goes below $${alert.value}`;
            } else if (alert.type === 'percent_change') {
                description = `Alert when ${alert.symbol} changes by more than ${alert.value}%`;
            }

            alertEl.innerHTML = `
                <div class="alert-info">
                    <div class="alert-title">${alert.symbol} Price Alert</div>
                    <div class="alert-description">${description}</div>
                </div>
                <div class="alert-controls">
                    <div class="alert-toggle ${alert.active ? 'active' : ''}" onclick="app.toggleAlert(${index})"></div>
                    <button class="action-btn delete-btn" onclick="app.deleteAlert(${index})" title="Delete Alert">🗑️</button>
                </div>
            `;
            container.appendChild(alertEl);
        });
    }

    switchTab(tabName) {
        if (!tabName) return;
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeTab) {
            activeTab.classList.add('active');
        }

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        const tabContent = document.getElementById(`${tabName}-tab`);
        if (tabContent) {
            tabContent.classList.add('active');
        }

        this.currentTab = tabName;

        // Initialize charts when charts tab is opened
        if (tabName === 'charts' && Object.keys(this.charts).length === 0) {
            setTimeout(() => this.initializeCharts(), 100);
        }
    }

    initializeCharts() {
        this.createPortfolioChart();
        this.createAllocationChart();
    }

    createPortfolioChart() {
        const ctx = document.getElementById('portfolioChart');
        if (!ctx) return;

        // Generate mock historical data
        const days = 30;
        const labels = [];
        const data = [];
        let baseValue = 50000;

        for (let i = days; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            
            baseValue += (Math.random() - 0.5) * 2000;
            data.push(baseValue);
        }

        this.charts.portfolio = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Portfolio Value',
                    data: data,
                    borderColor: '#00ff88',
                    backgroundColor: 'rgba(0, 255, 136, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#00ff88',
                    pointHoverBorderColor: '#ffffff',
                    pointHoverBorderWidth: 2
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
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#a1a8b0'
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#a1a8b0',
                            callback: function(value) {
                                return '$' + (value / 1000).toFixed(0) + 'K';
                            }
                        }
                    }
                }
            }
        });
    }

    createAllocationChart() {
        const ctx = document.getElementById('allocationChart');
        if (!ctx) return;

        const allocation = {};
        let totalValue = 0;

        this.portfolioData.forEach(stock => {
            const value = stock.shares * stock.currentPrice;
            totalValue += value;
            if (allocation[stock.sector]) {
                allocation[stock.sector] += value;
            } else {
                allocation[stock.sector] = value;
            }
        });

        const labels = Object.keys(allocation);
        const data = Object.values(allocation);
        const colors = ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454', '#13343B'];

        this.charts.allocation = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderColor: '#16181d',
                    borderWidth: 3,
                    hoverBorderWidth: 4,
                    hoverBorderColor: '#00ff88'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#a1a8b0',
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const percentage = ((context.parsed / totalValue) * 100).toFixed(1);
                                return `${context.label}: ${percentage}%`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }

    updateCharts() {
        if (this.charts.portfolio) {
            // Add new data point to portfolio chart
            const lastValue = this.charts.portfolio.data.datasets[0].data.slice(-1)[0] || 50000;
            const newValue = lastValue + (Math.random() - 0.5) * 1000;
            
            this.charts.portfolio.data.datasets[0].data.push(newValue);
            this.charts.portfolio.data.labels.push(new Date().toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit' 
            }));
            
            // Keep only last 20 data points
            if (this.charts.portfolio.data.datasets[0].data.length > 20) {
                this.charts.portfolio.data.datasets[0].data.shift();
                this.charts.portfolio.data.labels.shift();
            }
            
            this.charts.portfolio.update('none');
        }
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            
            // Focus first input
            const firstInput = modal.querySelector('input, select');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 100);
            }
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            
            // Reset form
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
            }
        }
    }

    showStockDetails(index) {
        const stock = this.portfolioData[index];
        const position = stock.shares * stock.currentPrice;
        const gainLoss = position - (stock.shares * stock.avgPrice);
        const gainLossPercent = ((gainLoss / (stock.shares * stock.avgPrice)) * 100).toFixed(2);
        
        const details = `
Stock Details for ${stock.symbol}:
- Company: ${stock.name}
- Current Price: ${this.formatCurrency(stock.currentPrice)}
- Shares Owned: ${stock.shares}
- Average Cost: ${this.formatCurrency(stock.avgPrice)}
- Position Value: ${this.formatCurrency(position)}
- Total Gain/Loss: ${this.formatCurrency(gainLoss)} (${gainLossPercent}%)
- Market Cap: ${stock.marketCap}
- Sector: ${stock.sector}
        `;
        
        alert(details);
        this.showToast(`Viewing details for ${stock.symbol}`, 'info');
    }

    addStock() {
        const symbol = document.getElementById('stockSymbol')?.value?.toUpperCase();
        const name = document.getElementById('stockName')?.value;
        const shares = parseFloat(document.getElementById('stockShares')?.value);
        const avgPrice = parseFloat(document.getElementById('stockPrice')?.value);

        if (symbol && name && shares && avgPrice && shares > 0 && avgPrice > 0) {
            const newStock = {
                symbol,
                name,
                shares,
                avgPrice,
                currentPrice: avgPrice + (Math.random() - 0.5) * 10,
                change: (Math.random() - 0.5) * 5,
                changePercent: (Math.random() - 0.5) * 3,
                marketCap: "N/A",
                sector: "Technology"
            };

            this.portfolioData.push(newStock);
            this.updatePortfolioOverview();
            this.renderHoldings();
            this.populateAlertSymbols();
            this.hideModal('addStockModal');
            this.showToast(`Added ${symbol} to portfolio`, 'success');
        } else {
            this.showToast('Please fill in all fields with valid values', 'error');
        }
    }

    editStock(index) {
        const stock = this.portfolioData[index];
        
        // Pre-fill modal with existing data
        const symbolInput = document.getElementById('stockSymbol');
        const nameInput = document.getElementById('stockName');
        const sharesInput = document.getElementById('stockShares');
        const priceInput = document.getElementById('stockPrice');
        
        if (symbolInput) symbolInput.value = stock.symbol;
        if (nameInput) nameInput.value = stock.name;
        if (sharesInput) sharesInput.value = stock.shares;
        if (priceInput) priceInput.value = stock.avgPrice;
        
        // Store the index for updating
        this.editingIndex = index;
        
        this.showModal('addStockModal');
        this.showToast(`Editing ${stock.symbol} position`, 'info');
    }

    deleteStock(index) {
        const stock = this.portfolioData[index];
        if (confirm(`Remove ${stock.symbol} from portfolio?`)) {
            this.portfolioData.splice(index, 1);
            this.updatePortfolioOverview();
            this.renderHoldings();
            this.populateAlertSymbols();
            this.showToast(`Removed ${stock.symbol} from portfolio`, 'success');
        }
    }

    addToWatchlist() {
        const symbol = prompt('Enter stock symbol to watch:')?.toUpperCase();
        if (symbol) {
            const existingStock = this.watchlistData.find(stock => stock.symbol === symbol);
            if (existingStock) {
                this.showToast(`${symbol} is already in your watchlist`, 'error');
                return;
            }

            const newWatch = {
                symbol,
                name: `${symbol} Inc.`,
                currentPrice: 100 + Math.random() * 400,
                change: (Math.random() - 0.5) * 10,
                changePercent: (Math.random() - 0.5) * 5,
                marketCap: "N/A",
                sector: "Technology"
            };

            this.watchlistData.push(newWatch);
            this.renderWatchlist();
            this.showToast(`Added ${symbol} to watchlist`, 'success');
        }
    }

    moveToPortfolio(index) {
        const stock = this.watchlistData[index];
        const sharesInput = prompt(`How many shares of ${stock.symbol} do you want to buy?`);
        const shares = parseFloat(sharesInput);
        
        if (shares && shares > 0) {
            const newStock = {
                ...stock,
                shares,
                avgPrice: stock.currentPrice
            };

            this.portfolioData.push(newStock);
            this.watchlistData.splice(index, 1);
            
            this.updatePortfolioOverview();
            this.renderHoldings();
            this.renderWatchlist();
            this.populateAlertSymbols();
            this.showToast(`Moved ${stock.symbol} to portfolio`, 'success');
        } else {
            this.showToast('Please enter a valid number of shares', 'error');
        }
    }

    populateAlertSymbols() {
        const select = document.getElementById('alertSymbol');
        if (!select) return;
        
        select.innerHTML = '<option value="">Select a stock</option>';
        
        this.portfolioData.forEach(stock => {
            const option = document.createElement('option');
            option.value = stock.symbol;
            option.textContent = `${stock.symbol} - ${stock.name}`;
            select.appendChild(option);
        });
    }

    createAlert() {
        const symbol = document.getElementById('alertSymbol')?.value;
        const type = document.getElementById('alertType')?.value;
        const value = parseFloat(document.getElementById('alertValue')?.value);

        if (symbol && type && value && value > 0) {
            const newAlert = {
                id: Date.now(),
                symbol,
                type,
                value,
                active: true
            };

            this.alertsData.push(newAlert);
            this.renderAlerts();
            this.hideModal('createAlertModal');
            this.showToast(`Created alert for ${symbol}`, 'success');
        } else {
            this.showToast('Please fill in all fields with valid values', 'error');
        }
    }

    toggleAlert(index) {
        if (this.alertsData[index]) {
            this.alertsData[index].active = !this.alertsData[index].active;
            this.renderAlerts();
            
            const status = this.alertsData[index].active ? 'enabled' : 'disabled';
            this.showToast(`Alert ${status} for ${this.alertsData[index].symbol}`, 'success');
        }
    }

    deleteAlert(index) {
        const alert = this.alertsData[index];
        if (alert && confirm(`Delete alert for ${alert.symbol}?`)) {
            this.alertsData.splice(index, 1);
            this.renderAlerts();
            this.showToast(`Deleted alert for ${alert.symbol}`, 'success');
        }
    }

    checkAlerts() {
        this.alertsData.forEach(alert => {
            if (!alert.active) return;

            const stock = this.portfolioData.find(s => s.symbol === alert.symbol);
            if (!stock) return;

            let triggered = false;
            let message = '';

            switch (alert.type) {
                case 'price_above':
                    if (stock.currentPrice >= alert.value) {
                        triggered = true;
                        message = `🚀 ${alert.symbol} price ($${stock.currentPrice.toFixed(2)}) is above your target of $${alert.value}`;
                    }
                    break;
                case 'price_below':
                    if (stock.currentPrice <= alert.value) {
                        triggered = true;
                        message = `📉 ${alert.symbol} price ($${stock.currentPrice.toFixed(2)}) is below your target of $${alert.value}`;
                    }
                    break;
                case 'percent_change':
                    if (Math.abs(stock.changePercent) >= alert.value) {
                        triggered = true;
                        message = `⚡ ${alert.symbol} changed by ${stock.changePercent.toFixed(2)}%, exceeding your ${alert.value}% threshold`;
                    }
                    break;
            }

            if (triggered) {
                this.addNotification(message);
                alert.active = false; // Disable alert after triggering
                this.renderAlerts();
            }
        });
    }

    addNotification(message) {
        const notification = {
            id: Date.now(),
            message,
            time: new Date().toLocaleTimeString(),
            icon: '🔔'
        };

        this.notifications.unshift(notification);
        
        // Keep only last 10 notifications
        if (this.notifications.length > 10) {
            this.notifications = this.notifications.slice(0, 10);
        }

        this.renderNotifications();
        this.showToast(message, 'success');

        // Browser notification if supported
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('StockTracker Pro Alert', {
                body: message,
                icon: '📈'
            });
        } else if ('Notification' in window && Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification('StockTracker Pro Alert', {
                        body: message,
                        icon: '📈'
                    });
                }
            });
        }
    }

    renderNotifications() {
        const container = document.getElementById('notificationsList');
        if (!container) return;

        container.innerHTML = '';

        if (this.notifications.length === 0) {
            container.innerHTML = '<div class="notification-item">No recent notifications</div>';
            return;
        }

        this.notifications.forEach(notif => {
            const notifEl = document.createElement('div');
            notifEl.className = 'notification-item';
            notifEl.innerHTML = `
                <div class="notification-icon">${notif.icon}</div>
                <div class="notification-text">${notif.message}</div>
                <div class="notification-time">${notif.time}</div>
            `;
            container.appendChild(notifEl);
        });
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
        
        toast.innerHTML = `
            <div class="toast-content">
                <div class="toast-icon">${icon}</div>
                <div class="toast-message">${message}</div>
            </div>
        `;

        container.appendChild(toast);

        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => {
                if (container.contains(toast)) {
                    container.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    }
}

// Initialize the app when DOM is ready
let app;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        app = new StockTrackerApp();
    });
} else {
    app = new StockTrackerApp();
}

// Request notification permission on load
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}