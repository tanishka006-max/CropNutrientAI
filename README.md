# Crop Nutrient AI

## Overview

Crop Nutrient AI is an AI-powered precision agriculture platform that analyzes crop leaf images to identify nutrient deficiencies using deep learning. The system provides nutrient deficiency classification, soil health insights, and fertilizer recommendations to help farmers improve crop productivity and decision-making.

## Features

* Upload crop leaf images
* AI-based nutrient deficiency detection
* Classification into 6 nutrient deficiency classes
* Fertilizer recommendations
* Confidence score visualization
* Modern web interface
* Real-time prediction results

## Tech Stack

### Frontend

* Next.js
* React.js
* TypeScript
* Tailwind CSS

### Backend

* Node.js
* Express.js
* Prisma ORM

### Database

* Supabase PostgreSQL

### AI/ML

* TensorFlow
* Keras
* Transfer Learning (ResNet50)

## Installation

### Frontend
cd frontend
npm install
npm run dev


### Backend
cd backend
npm install
npm run dev


### AI Service
bash
pip install -r requirements.txt
python app.py


## How It Works

1. User uploads a crop leaf image.
2. Image is preprocessed and resized.
3. TensorFlow model analyzes the image.
4. Model predicts the nutrient deficiency class.
5. System displays prediction confidence.
6. Fertilizer recommendations are generated.

## Project Architecture

Frontend (next)
↓
Backend API (Node.js + Express)
↓
TensorFlow Model (ResNet50)
↓
Supabase PostgreSQL Database
↓
Prediction & Recommendation

## Installation

### Frontend

npm install
npm run dev

### Backend

npm install
npm run dev

### AI Dependencies

pip install -r requirements.txt

## Future Enhancements

* Admin Dashboard
* Multi-language Support
* Disease Detection
* Mobile Application
* Farmer Analytics Dashboard

## Author

Tanishka Sonawane
