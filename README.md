# 🌡️ India Weather Analysis Dashboard

A comprehensive weather analysis dashboard built with Flask (Python backend) and interactive JavaScript frontend.

## 📁 Project Structure

```
weather-analysis/
│
├── app.py                      # Flask backend application
├── README.md                   # Project documentation
│
├── templates/                  # HTML templates
│   └── index.html             # Main dashboard page
│
├── static/                     # Static assets
│   ├── css/
│   │   └── style.css          # All styling
│   └── js/
│       └── app.js             # Frontend JavaScript logic
│
└── .venv/                      # Python virtual environment (not in git)
```

## 🚀 Features

### Interactive Data Exploration

- **Year Selection**: Browse temperature data from 1901-2017
- **Month Selection**: View specific month trends across all years
- **Animated Playback**: Watch temperature changes throughout the year

### Advanced Analysis Tools

1. **📊 Overview Tab**: Quick statistics and insights
2. **⚖️ Compare Years**: Multi-year comparison with overlay charts
3. **🔍 Search**: Temperature-based search functionality
4. **🌡️ Heatmap**: Interactive color-coded temperature grid
5. **📈 Advanced Analysis**: Temperature variability and patterns

### API Endpoints

#### Basic Data

- `GET /api/years` - List all available years
- `GET /api/months` - List all months
- `GET /api/year/<year>` - Get monthly data for specific year
- `GET /api/month/<month>/trend` - Historical trend for specific month

#### Statistics & Analysis

- `GET /api/statistics/<year>` - Statistical analysis for a year
- `GET /api/decadal-averages` - Temperature averages by decade
- `GET /api/analysis/seasonal` - Seasonal temperature patterns
- `GET /api/analysis/extremes` - Extreme temperature records
- `GET /api/analysis/temperature-range` - Temperature variability

#### Interactive Features

- `POST /api/compare/years` - Compare multiple years
- `GET /api/search/temperature` - Search by temperature criteria
- `GET /api/analysis/correlations` - Month-to-month correlations

#### Health Check

- `GET /api/health` - Server health status

## 🛠️ Installation

### Prerequisites

- Python 3.7 or higher
- pip (Python package manager)

### Setup Steps

1. **Clone or download the project**

2. **Create a virtual environment**

   ```bash
   python -m venv .venv
   ```

3. **Activate the virtual environment**

   - Windows: `.venv\Scripts\activate`
   - Mac/Linux: `source .venv/bin/activate`

4. **Install dependencies**

   ```bash
   pip install flask flask-cors pandas numpy
   ```

5. **Run the application**

   ```bash
   python app.py
   ```

6. **Open your browser**
   Navigate to: `http://localhost:5000`

## 📊 Data Source

The dashboard uses historical temperature data for India from 1901-2017, covering:

- 117 years of data
- 12 months per year
- Temperature measurements in Celsius

## 🎨 Technologies Used

### Backend

- **Flask**: Python web framework
- **Pandas**: Data manipulation and analysis
- **NumPy**: Numerical computations
- **Flask-CORS**: Cross-origin resource sharing

### Frontend

- **HTML5**: Structure
- **CSS3**: Styling with gradients and animations
- **JavaScript (ES6+)**: Interactive functionality
- **Chart.js**: Data visualization

## 🔧 Development

### File Organization

- **`app.py`**: Contains all Flask routes and data processing logic
- **`templates/index.html`**: Main HTML structure
- **`static/css/style.css`**: All styling and animations
- **`static/js/app.js`**: Frontend logic and API interactions

### Adding New Features

1. **Add new API endpoint**: Edit `app.py` and add a new route
2. **Add new visualization**: Edit `static/js/app.js` to add charts
3. **Style changes**: Edit `static/css/style.css`

## 📝 Usage Examples

### Compare Multiple Years

1. Navigate to "Compare Years" tab
2. Select 2 or more years using checkboxes
3. Click "Compare Selected Years"
4. View overlay chart and comparison table

### Search by Temperature

1. Go to "Search" tab
2. Enter min/max temperature range
3. Optionally select a specific month
4. Click "Search" to see matching records
5. Click any result to view details

### View Temperature Heatmap

1. Switch to "Heatmap" tab
2. See color-coded temperatures for last 10 years
3. Click any cell to jump to that year/month

## 🌟 Key Insights

The dashboard automatically calculates:

- Average annual temperatures
- Temperature changes since 1901
- Hottest and coldest months
- Seasonal patterns
- Decadal trends
- Temperature variability

## 📄 License

This project is open source and available for educational purposes.

## 👤 Author

Created with ❤️ for climate data analysis and visualization
