# web_dev_project
web application..
# Marsa 🌊
### Smart Marine Fishing Platform

Marsa is a web application designed to help users explore fishing locations along the Algerian coast.

It provides an interactive map, coastal wilaya search, fishing area information, weather data, marine conditions, and fish information in one platform.

---

## 🌊 Project Overview

Marsa helps users discover fishing locations along the Algerian coastline.

Users can explore coastal wilayas through an interactive map or navigate through the application's pages to access information about fishing areas, weather conditions, marine conditions, and fish species.

## ✨ Features

- **Interactive Map:** Explore Algeria's coastal wilayas using Leaflet.js.
- **Wilaya Search:** Search for coastal wilayas in Arabic and English.
- **Fishing Locations:** Discover fishing areas along the Algerian coast.
- **Weather Information:** Access weather-related data.
- **Marine Conditions:** Explore available marine information.
- **Fish Information:** Discover different fish species.
- **Database Integration:** Store and retrieve application data using MySQL.

## 🛠️ Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- Leaflet.js
- OpenStreetMap

### Backend
- Python
- FastAPI
- SQLAlchemy

### Database
- MySQL / MariaDB
- XAMPP

### Development Tools
- Visual Studio Code
- Git and GitHub
- VS Code Live Server

## 📁 Project Structure

```text
web_dev_project/
│
├── .github/
│   └── CODEOWNERS
│
├── backend/
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── fish.py
│   │   ├── locations.py
│   │   └── weather.py
│   │
│   ├── services/
│   ├── .env.example
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   └── requirements.txt
│
├── database/
│   ├── 01_schema.sql
│   ├── 02_seed_data.sql
│   ├── 03_test_queries.sql
│   └── 04_negative_tests.sql
│
├── frontend/
│   ├── assets/
│   │   ├── images/
│   │   └── wilayas.geojson
│   │
│   ├── css/
│   │   ├── dashboard.css
│   │   ├── fishing.css
│   │   ├── map.css
│   │   ├── style.css
│   │   └── weather.css
│   │
│   ├── img/
│   │   └── fish/
│   │       ├── 1.png
│   │       ├── 2.png
│   │       ├── 3.png
│   │       ├── 4.png
│   │       ├── 5.jpg
│   │       └── 6.png
│   │
│   ├── js/
│   │   ├── api.js
│   │   ├── dashboard.js
│   │   ├── fishing.js
│   │   ├── main.js
│   │   ├── map.js
│   │   └── weather.js
│   │
│   ├── dashboard.html
│   ├── fishing.html
│   ├── index.html
│   ├── map.html
│   └── weather.html
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/RaniaHoudaci/web_dev_project.git
```

Navigate to the project directory:

```bash
cd web_dev_project
```

### 2. Database Setup

1. Install and start XAMPP.
2. Start Apache and MySQL.
3. Open phpMyAdmin.
4. Execute the SQL files in the `database/` directory in the following order:

   - `01_schema.sql`
   - `02_seed_data.sql`

The remaining SQL files contain database test queries.

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file from the example:

```bash
copy .env.example .env
```

Configure the database connection settings in `.env` according to your local MySQL configuration.

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

### 4. API Documentation

FastAPI provides interactive API documentation.

After starting the backend, open:

http://127.0.0.1:8000/docs

### 5. Frontend Setup

1. Open the project in Visual Studio Code.
2. Open the `frontend` directory.
3. Run `index.html` using the Live Server extension.
4. Open the application in your browser.

## 🔌 Backend Modules

The backend is organized into the following routers:

- **Locations:** Handles coastal wilayas and fishing locations.
- **Weather:** Handles weather-related information.
- **Fish:** Handles fish species information.

## 👥 Team Members and Responsibilities

### Person 1 -@bsaracseng24-sys– Locations & Wilayas
- **Frontend:** Map
- **Backend:** Location

### Person 2 -@RaniaHoudaci– Weather API
- **Frontend:** Home
- **Backend:** Weather

### Person 3 –@hibanour2006-lab- Marine Conditions
- **Frontend:** Weather
- **Backend:** Marine Conditions

### Person 4 -@reggabmeriemm– Fish Information
- **Frontend:** Fish
- **Backend:** Fish

### Person 5 -@serine-ch24– Fishing Dashboard & Integration
- **Frontend:** Dashboard
- **Backend:** Database

## 📌 Project Status

**Completed**

All application pages and main features are working.

## 🔗 GitHub Repository

https://github.com/RaniaHoudaci/web_dev_project

---

**Marsa – Discover the Algerian coast and explore fishing locations.*