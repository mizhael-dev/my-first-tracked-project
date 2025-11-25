// Stock Chart Application for IQ ticker
let stockData = [];
let priceChart = null;
let volumeChart = null;

// Alpha Vantage API configuration
// Get your free API key from: https://www.alphavantage.co/support/#api-key
const API_KEY = 'demo'; // Replace with your API key
const TICKER = 'IQ';

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeDateInputs();
    setupEventListeners();
    showStatus('Ready to load data. Click "Load 5 Year Data" to begin.', 'info');
});

function initializeDateInputs() {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - 1); // Default to 1 year view

    document.getElementById('endDate').valueAsDate = endDate;
    document.getElementById('startDate').valueAsDate = startDate;
}

function setupEventListeners() {
    document.getElementById('loadData').addEventListener('click', loadStockData);
    document.getElementById('updateChart').addEventListener('click', updateChartView);
}

function showStatus(message, type = 'info') {
    const statusDiv = document.getElementById('status');
    statusDiv.className = `status ${type}`;
    statusDiv.innerHTML = `<p>${message}</p>`;
}

async function loadStockData() {
    showStatus('Loading 5 years of stock data for IQ... This may take a moment.', 'info');

    try {
        // Try to fetch from Alpha Vantage API
        const data = await fetchFromAlphaVantage();

        if (data && data.length > 0) {
            stockData = data;
            showStatus(`Successfully loaded ${data.length} days of stock data!`, 'success');
            updateChartView();
        } else {
            throw new Error('No data received from API');
        }
    } catch (error) {
        console.error('Error loading data:', error);
        showStatus(`Error loading data: ${error.message}. Using sample data instead.`, 'error');

        // Fallback to sample data
        stockData = generateSampleData();
        updateChartView();
    }
}

async function fetchFromAlphaVantage() {
    const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${TICKER}&outputsize=full&apikey=${API_KEY}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data['Error Message']) {
            throw new Error('Invalid API call or ticker symbol');
        }

        if (data['Note']) {
            throw new Error('API call frequency limit reached. Please wait or use your own API key.');
        }

        const timeSeries = data['Time Series (Daily)'];
        if (!timeSeries) {
            throw new Error('No time series data available');
        }

        // Convert to array format
        const stockArray = [];
        const endDate = new Date();
        const startDate = new Date();
        startDate.setFullYear(startDate.getFullYear() - 5); // 5 years ago

        for (const [date, values] of Object.entries(timeSeries)) {
            const dateObj = new Date(date);
            if (dateObj >= startDate && dateObj <= endDate) {
                stockArray.push({
                    date: date,
                    open: parseFloat(values['1. open']),
                    high: parseFloat(values['2. high']),
                    low: parseFloat(values['3. low']),
                    close: parseFloat(values['4. close']),
                    volume: parseInt(values['5. volume'])
                });
            }
        }

        // Sort by date ascending
        stockArray.sort((a, b) => new Date(a.date) - new Date(b.date));

        return stockArray;
    } catch (error) {
        console.error('Alpha Vantage fetch error:', error);
        throw error;
    }
}

function generateSampleData() {
    // Generate 5 years of sample data for demonstration
    const data = [];
    const endDate = new Date();
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - 5);

    let currentPrice = 3.50; // Starting price for IQ
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        // Skip weekends
        if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
            // Add some randomness to simulate price movement
            const change = (Math.random() - 0.48) * 0.3; // Slight upward bias
            currentPrice = Math.max(1, currentPrice + change);

            const open = currentPrice;
            const high = currentPrice + Math.random() * 0.2;
            const low = currentPrice - Math.random() * 0.2;
            const close = low + Math.random() * (high - low);

            data.push({
                date: currentDate.toISOString().split('T')[0],
                open: parseFloat(open.toFixed(2)),
                high: parseFloat(high.toFixed(2)),
                low: parseFloat(low.toFixed(2)),
                close: parseFloat(close.toFixed(2)),
                volume: Math.floor(Math.random() * 10000000) + 1000000
            });

            currentPrice = close;
        }

        currentDate.setDate(currentDate.getDate() + 1);
    }

    return data;
}

function updateChartView() {
    if (stockData.length === 0) {
        showStatus('No data available. Please load data first.', 'error');
        return;
    }

    const startDate = new Date(document.getElementById('startDate').value);
    const endDate = new Date(document.getElementById('endDate').value);

    if (startDate > endDate) {
        showStatus('Start date must be before end date.', 'error');
        return;
    }

    // Filter data for selected period
    const filteredData = stockData.filter(item => {
        const date = new Date(item.date);
        return date >= startDate && date <= endDate;
    });

    if (filteredData.length === 0) {
        showStatus('No data available for selected date range.', 'error');
        return;
    }

    // Calculate year-ago data
    const dataWithYearAgo = filteredData.map(item => {
        const currentDate = new Date(item.date);
        const yearAgoDate = new Date(currentDate);
        yearAgoDate.setFullYear(yearAgoDate.getFullYear() - 1);

        // Find closest match for year ago date
        const yearAgoItem = findClosestDate(stockData, yearAgoDate);

        return {
            ...item,
            yearAgoPrice: yearAgoItem ? yearAgoItem.close : null
        };
    });

    createPriceChart(dataWithYearAgo);
    createVolumeChart(filteredData);

    showStatus(`Displaying ${filteredData.length} days of data from ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`, 'success');
}

function findClosestDate(data, targetDate) {
    let closest = null;
    let minDiff = Infinity;

    for (const item of data) {
        const itemDate = new Date(item.date);
        const diff = Math.abs(itemDate - targetDate);

        if (diff < minDiff) {
            minDiff = diff;
            closest = item;
        }

        // If we find exact match or within 7 days, that's good enough
        if (diff < 7 * 24 * 60 * 60 * 1000) {
            break;
        }
    }

    return closest;
}

function createPriceChart(data) {
    const ctx = document.getElementById('priceChart').getContext('2d');

    // Destroy existing chart if it exists
    if (priceChart) {
        priceChart.destroy();
    }

    const labels = data.map(item => item.date);
    const currentPrices = data.map(item => item.close);
    const yearAgoPrices = data.map(item => item.yearAgoPrice);

    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Current Period Price',
                    data: currentPrices,
                    borderColor: 'rgb(54, 162, 235)',
                    backgroundColor: 'rgba(54, 162, 235, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 5,
                    tension: 0.1,
                    yAxisID: 'y'
                },
                {
                    label: 'Year Ago Price',
                    data: yearAgoPrices,
                    borderColor: 'rgb(255, 159, 64)',
                    backgroundColor: 'rgba(255, 159, 64, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 5,
                    tension: 0.1,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                title: {
                    display: true,
                    text: `${TICKER} Stock Price - Current vs Year Ago`,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += '$' + context.parsed.y.toFixed(2);
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'time',
                    time: {
                        unit: 'day',
                        displayFormats: {
                            day: 'MMM dd, yyyy'
                        }
                    },
                    title: {
                        display: true,
                        text: 'Date'
                    }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Current Price ($)'
                    },
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toFixed(2);
                        }
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Year Ago Price ($)'
                    },
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toFixed(2);
                        }
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                }
            }
        }
    });
}

function createVolumeChart(data) {
    const ctx = document.getElementById('volumeChart').getContext('2d');

    // Destroy existing chart if it exists
    if (volumeChart) {
        volumeChart.destroy();
    }

    const labels = data.map(item => item.date);
    const volumes = data.map(item => item.volume);

    volumeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Volume',
                    data: volumes,
                    backgroundColor: 'rgba(102, 126, 234, 0.6)',
                    borderColor: 'rgb(102, 126, 234)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `${TICKER} Trading Volume`,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += context.parsed.y.toLocaleString();
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'time',
                    time: {
                        unit: 'day',
                        displayFormats: {
                            day: 'MMM dd, yyyy'
                        }
                    },
                    title: {
                        display: true,
                        text: 'Date'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Volume'
                    },
                    ticks: {
                        callback: function(value) {
                            return value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}
