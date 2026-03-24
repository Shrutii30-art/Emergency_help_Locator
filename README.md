# Emergency Help Application

A full-stack application connecting people with nearby emergency resources using Firebase and geolocation.

## Project Structure

```
├── Backend/          # FastAPI backend
│   ├── main.py      # Main application entry point
│   ├── requirements.txt
│   ├── firebase-key.json
│   └── venv/        # Python virtual environment
├── Frontend/        # React frontend
└── README.md
```

## Backend Setup

### Prerequisites
- Python 3.8+
- pip

### Installation

1. Navigate to the Backend directory:
```bash
cd Backend
```

2. Create and activate virtual environment:
```bash
# On Windows
python -m venv venv
venv\Scripts\activate

# On macOS/Linux
python -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

### Running the Backend

```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

API Endpoints:
- `GET /nearby-help` - Get nearby help resources with coordinates

## Frontend Setup

### Prerequisites
- Node.js 14+
- npm or yarn

### Installation

1. Navigate to the Frontend directory:
```bash
cd Frontend
```

2. Install dependencies:
```bash
npm install
```

### Running the Frontend

```bash
npm start
```

The app will be available at `http://localhost:3000`

## Firebase Configuration

Place your firebase service account key as `Backend/firebase-key.json`. **Do not commit this file to version control.**

## API Communication

The frontend communicates with the backend at `http://localhost:8000` (can be changed in environment variables).

## License

MIT
