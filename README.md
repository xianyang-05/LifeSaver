# 🚤 LifeSaver — Autonomous Flood Rescue System

LifeSaver is an intelligent autonomous flood rescue system that combines **AI-powered decision making**, **real-time flood prediction**, and **autonomous boat navigation** to save lives during flood disasters. The system provides a comprehensive dashboard for monitoring and controlling a fleet of rescue boats deployed in flood-affected areas.

## 🌊 What This System Does

During flood emergencies, LifeSaver autonomously:

1. **Detects victims** using computer vision (YOLOv8) from aerial and onboard cameras
2. **Predicts flood levels** using an LSTM deep learning model trained on real Malaysian hydrological data (JPS Malaysia)
3. **Navigates rescue boats** autonomously using SLAM mapping, A* global path planning, and DWA local obstacle avoidance
4. **Prioritizes rescues** using a multi-factor scoring algorithm (water depth, distance, environment risk, waiting time)
5. **Provides real-time monitoring** through an interactive command dashboard

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────┐
│              Next.js Frontend (Dashboard)        │
│  ┌───────────┐ ┌──────────┐ ┌─────────────────┐ │
│  │ Live Map  │ │ AI       │ │ Flood           │ │
│  │ (Leaflet) │ │ Decision │ │ Intelligence    │ │
│  └───────────┘ └──────────┘ └─────────────────┘ │
│  ┌───────────┐ ┌──────────────────────────────┐  │
│  │ Dashboard │ │ System Management            │  │
│  └───────────┘ └──────────────────────────────┘  │
└────────────────────┬────────────────────────────┘
                     │ REST API
┌────────────────────▼────────────────────────────┐
│           FastAPI Backend (app.py)                │
│   ┌─────────────────────────────────────────┐    │
│   │   LSTM Flood Prediction Model (.h5)     │    │
│   │   Trained on JPS Malaysia Hydro Data    │    │
│   └─────────────────────────────────────────┘    │
└──────────────────────────────────────────────────┘
```

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| **Maps** | Leaflet.js (interactive flood/rescue maps) |
| **Charts** | Recharts (system metrics, flood predictions) |
| **UI Components** | Radix UI, shadcn/ui, Lucide Icons |
| **Backend API** | FastAPI, Uvicorn |
| **AI/ML Model** | TensorFlow/Keras LSTM (flood prediction) |
| **Computer Vision** | YOLOv8 (victim detection) |
| **Navigation AI** | SLAM, A* Pathfinding, DWA Obstacle Avoidance |
| **Data** | JPS Malaysia Hydrological Dataset |

## 🖥️ Dashboard Pages

### 1. Dashboard (Home)
Overview of the entire rescue operation — flood alert level, active missions, boat fleet status, and a mini live map.

### 2. Live Map
Real-time interactive map showing boat positions, victim locations, planned routes, and hazard zones. Includes mission controls (start, pause, return to base, manual override).

### 3. AI Decision
Visualizes how the AI makes rescue decisions:
- **SLAM Mapping** — real-time environment mapping with LiDAR point clouds
- **A\* Global Planning** — optimal rescue path calculation
- **DWA Local Planning** — dynamic obstacle avoidance trajectories
- **Victim Detection** — live camera feed with YOLOv8 bounding boxes
- **Priority Scoring** — multi-factor rescue priority ranking

### 4. Flood Intelligence
AI-driven flood analysis powered by the LSTM model:
- Current water level monitoring with dynamic alerts
- 24-hour water depth prediction chart
- 7-day flood area growth forecast
- Interactive flood risk heatmap (George Town, Bayan Lepas, Butterworth)

### 5. System Management
Fleet control and diagnostics:
- Boat management table (status, battery, location, mode)
- Remote operator interface with manual thruster controls (D-pad)
- Real-time CPU, memory, temperature, and communication monitoring
- Emergency override controls

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+
- **Python** 3.10+
- **npm** or **pnpm**

### Frontend Setup
```bash
# Install dependencies
npm install

# Run development server
npm run dev
```
The dashboard will be available at `http://localhost:3000`.

### Backend Setup
```bash
# Install Python dependencies
pip install fastapi uvicorn numpy tensorflow pydantic

# Run the API server
python app.py
```
The API will be available at `http://localhost:8000`.

### Train the LSTM Model
```bash
# Install training dependencies
pip install pandas scikit-learn tensorflow

# Train the model
python train_model.py
```
The trained model is saved to `./models/flood_lstm.h5`.

## 📁 Project Structure

```
LifeSaver/
├── app/                          # Next.js pages
│   ├── layout.tsx                # Root layout with sidebar + navbar
│   ├── page.tsx                  # Dashboard (home page)
│   ├── live-map/                 # Live map page
│   ├── ai-decision/             # AI decision page
│   ├── flood-intelligence/      # Flood intelligence page
│   └── system/                  # System management page
├── components/
│   ├── dashboard/               # Dashboard widgets
│   ├── live-map/                # Map components (Leaflet)
│   ├── ai-decision/            # SLAM, A*, DWA map visualizations
│   ├── flood-intelligence/     # Flood maps and charts
│   ├── system/                 # System diagnostics components
│   ├── layout/                 # Sidebar, Navbar
│   └── ui/                     # Reusable UI components (shadcn)
├── lib/                        # Mock data and utilities
├── data/                       # JPS Malaysia Hydrological Dataset
├── models/                     # Trained LSTM model (.h5)
├── app.py                      # FastAPI backend server
├── train_model.py              # LSTM model training script
└── package.json                # Node.js dependencies
```

## 📄 API Endpoint

### `POST /api/predict`
Accepts 24 hours of sensor data and returns a flood risk prediction.

**Request Body:**
```json
[
  { "rainfall_mm": 12.5, "river_level_m": 3.2 },
  ...
]
```

**Response:**
```json
{
  "status": "success",
  "flood_risk": 0.8523,
  "water_depth": 320.0,
  "alertLevel": "Warning",
  "message": "Warning level detected. Water depth is 320.00cm with 85.2% flood risk."
}
```

## 👥 Team

LifeSaver — Built for flood disaster response in Penang, Malaysia.
