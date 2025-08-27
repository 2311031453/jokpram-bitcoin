document.addEventListener('DOMContentLoaded', function() {
    // Elemen DOM
    const cryptoGrid = document.getElementById('cryptoGrid');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const refreshBtn = document.getElementById('refreshBtn');
    const loadingElement = document.getElementById('loading');
    const lastUpdatedElement = document.getElementById('lastUpdated');
    
    // State aplikasi
    let cryptoData = [];
    let filteredData = [];
    let sortBy = 'rank';
    
    // API Configuration
    const API_URL = 'https://api.coingecko.com/api/v3/coins/markets';
    const API_PARAMS = {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: 50,
        page: 1,
        sparkline: false,
        price_change_percentage: '24h'
    };
    
    // Inisialisasi aplikasi
    initApp();
    
    // Fungsi inisialisasi
    function initApp() {
        fetchCryptoData();
        
        // Event listeners
        searchInput.addEventListener('input', handleSearch);
        sortSelect.addEventListener('change', handleSortChange);
        refreshBtn.addEventListener('click', fetchCryptoData);
        
        // Auto-refresh setiap 60 detik
        setInterval(fetchCryptoData, 60000);
    }
    
    // Fetch data dari API
    function fetchCryptoData() {
        loadingElement.style.display = 'block';
        cryptoGrid.innerHTML = '';
        
        const url = new URL(API_URL);
        Object.keys(API_PARAMS).forEach(key => 
            url.searchParams.append(key, API_PARAMS[key])
        );
        
        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                cryptoData = data;
                filteredData = [...cryptoData];
                renderCryptoCards();
                updateLastUpdated();
                loadingElement.style.display = 'none';
            })
            .catch(error => {
                console.error('Error fetching data:', error);
                loadingElement.innerHTML = `
                    <p>Gagal mengambil data. Silakan coba lagi.</p>
                    <button onclick="fetchCryptoData()" class="refresh-btn">Coba Lagi</button>
                `;
            });
    }
    
    // Render kartu cryptocurrency
    function renderCryptoCards() {
        cryptoGrid.innerHTML = '';
        
        if (filteredData.length === 0) {
            cryptoGrid.innerHTML = '<p class="no-results">Tidak ada cryptocurrency yang sesuai dengan pencarian.</p>';
            return;
        }
        
        // Urutkan data
        sortData();
        
        filteredData.forEach(crypto => {
            const card = createCryptoCard(crypto);
            cryptoGrid.appendChild(card);
        });
    }
    
    // Buat elemen kartu untuk cryptocurrency
    function createCryptoCard(crypto) {
        const card = document.createElement('div');
        card.className = 'crypto-card';
        
        const priceChangeClass = crypto.price_change_percentage_24h >= 0 ? 'positive' : 'negative';
        const priceChangeIcon = crypto.price_change_percentage_24h >= 0 ? '📈' : '📉';
        
        card.innerHTML = `
            <div class="crypto-header">
                <div class="crypto-icon">${crypto.symbol.toUpperCase()}</div>
                <div class="crypto-name">
                    <h3>${crypto.name}</h3>
                    <span class="crypto-symbol">${crypto.symbol.toUpperCase()}</span>
                </div>
                <span class="rank">#${crypto.market_cap_rank}</span>
            </div>
            <div class="crypto-price">$${formatNumber(crypto.current_price)}</div>
            <div class="crypto-details">
                <div class="detail-item">
                    <div class="detail-label">24j Change</div>
                    <div class="detail-value ${priceChangeClass}">${priceChangeIcon} ${crypto.price_change_percentage_24h.toFixed(2)}%</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Market Cap</div>
                    <div class="detail-value">$${formatMarketCap(crypto.market_cap)}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Volume (24j)</div>
                    <div class="detail-value">$${formatMarketCap(crypto.total_volume)}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Circulating Supply</div>
                    <div class="detail-value">${formatNumber(crypto.circulating_supply)} ${crypto.symbol.toUpperCase()}</div>
                </div>
            </div>
        `;
        
        return card;
    }
    
    // Handle pencarian
    function handleSearch() {
        const searchTerm = searchInput.value.toLowerCase();
        
        if (searchTerm === '') {
            filteredData = [...cryptoData];
        } else {
            filteredData = cryptoData.filter(crypto => 
                crypto.name.toLowerCase().includes(searchTerm) || 
                crypto.symbol.toLowerCase().includes(searchTerm)
            );
        }
        
        renderCryptoCards();
    }
    
    // Handle perubahan pengurutan
    function handleSortChange() {
        sortBy = sortSelect.value;
        renderCryptoCards();
    }
    
    // Urutkan data berdasarkan kriteria yang dipilih
    function sortData() {
        switch(sortBy) {
            case 'name':
                filteredData.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'price':
                filteredData.sort((a, b) => b.current_price - a.current_price);
                break;
            case 'change':
                filteredData.sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h);
                break;
            case 'rank':
            default:
                filteredData.sort((a, b) => a.market_cap_rank - b.market_cap_rank);
        }
    }
    
    // Update waktu pembaruan terakhir
    function updateLastUpdated() {
        const now = new Date();
        const formattedTime = now.toLocaleTimeString('id-ID', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
        lastUpdatedElement.textContent = `Terakhir diperbarui: ${formattedTime}`;
    }
    
    // Format angka dengan pemisah ribuan
    function formatNumber(num) {
        if (num === null || num === undefined) return 'N/A';
        
        if (num < 1) {
            return num.toFixed(6);
        }
        
        return new Intl.NumberFormat('en-US', {
            maximumFractionDigits: 2
        }).format(num);
    }
    
    // Format market cap menjadi format yang lebih mudah dibaca
    function formatMarketCap(num) {
        if (num === null || num === undefined) return 'N/A';
        
        if (num >= 1e12) {
            return (num / 1e12).toFixed(2) + 'T';
        } else if (num >= 1e9) {
            return (num / 1e9).toFixed(2) + 'B';
        } else if (num >= 1e6) {
            return (num / 1e6).toFixed(2) + 'M';
        } else if (num >= 1e3) {
            return (num / 1e3).toFixed(2) + 'K';
        } else {
            return num.toString();
        }
    }
});