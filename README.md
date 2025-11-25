# IQ Stock Chart Web Application

A web application that displays historical stock price and volume data for the IQ ticker (NASDAQ) with year-over-year price comparison.

## Features

- **5-Year Historical Data**: Fetches up to 5 years of daily stock data for IQ ticker
- **Dual-Axis Price Chart**:
  - Primary axis shows current period prices (blue line)
  - Secondary axis shows prices from one year ago (orange line)
- **Volume Chart**: Bar chart displaying daily trading volume
- **Date Range Selection**: Custom date range picker to focus on specific time periods
- **Responsive Design**: Works on desktop and mobile devices

## Quick Start

1. Open `index.html` in a web browser
2. Click "Load 5 Year Data" to fetch stock data
3. Use the date range selectors to adjust the view period
4. Click "Update Chart" to refresh the visualization

## API Configuration

The application uses Alpha Vantage API to fetch real stock data. To use real data:

1. Get a free API key from [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Open `app.js` and replace the API_KEY value:
   ```javascript
   const API_KEY = 'YOUR_API_KEY_HERE';
   ```

**Note**: If the API is unavailable or rate-limited, the application automatically falls back to generated sample data for demonstration purposes.

## Files

- `index.html` - Main HTML structure
- `styles.css` - Styling and responsive design
- `app.js` - JavaScript logic for data fetching and chart rendering

## Technologies Used

- **Chart.js** - Charting library for visualizations
- **Alpha Vantage API** - Stock market data provider
- **Vanilla JavaScript** - No framework dependencies
- **CSS3** - Modern styling with gradients and transitions

## How It Works

1. **Data Fetching**: Retrieves daily stock data from Alpha Vantage API
2. **Year-Ago Calculation**: For each date in the selected range, finds the corresponding price from one year earlier
3. **Dual-Axis Rendering**: Uses Chart.js to render two Y-axes for price comparison
4. **Volume Display**: Shows trading volume in a separate bar chart

## Browser Compatibility

Works in all modern browsers that support:
- ES6 JavaScript
- Fetch API
- CSS Grid and Flexbox
- HTML5 date inputs