# 🌿 CropNutrient AI — Frontend

**AI-Powered Crop Nutrient Deficiency Detection Platform**  
Enterprise-grade Next.js 14 web application for Indian agricultural diagnostics.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Features](#features)
- [Pages](#pages)
- [API Integration](#api-integration)
- [Architecture](#architecture)
- [Testing](#testing)
- [Deployment](#deployment)

---

## Overview

CropNutrient AI is a full-featured agricultural AI decision-support platform that:

- Analyzes crop leaf images using **ResNet50 CNN** (92.4% accuracy)
- Detects **5 nutrient deficiencies** (N, P, K, Fe, Zn) + Healthy classification
- Provides **Grad-CAM visual explainability** for every prediction
- Supports **Rice, Wheat, Maize** crops
- Delivers **fertilizer recommendations** with dosage guidance
- Enables **agronomist expert review** workflow
- Supports **5 Indian languages** (English, Hindi, Marathi, Tamil, Telugu)
- Optimized for **low-bandwidth, rural, mobile** usage

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v3 |
| State | Zustand v4 |
| Animations | Framer Motion v11 |
| Charts | Recharts v2 |
| 3D | Three.js + React Three Fiber |
| Forms | React Hook Form + Zod |
| HTTP | Axios |
| PDF | jsPDF + html2canvas |
| File Upload | react-dropzone |
| Toast | react-hot-toast |
| Testing | Jest + Testing Library |
| Backend | FastAPI (Python) — separate repo |

---

## Folder Structure

```
cropnutrient-ai-frontend/
├── public/                     # Static assets
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/             # Login, Register, Forgot Password
│   │   ├── (dashboard)/        # Protected dashboard pages
│   │   │   ├── dashboard/      # Main dashboard
│   │   │   ├── upload/         # Image upload & diagnosis
│   │   │   ├── analysis/[id]/  # Diagnosis result page
│   │   │   ├── history/        # Case history table
│   │   │   ├── reports/        # Generated reports
│   │   │   ├── settings/       # User settings
│   │   │   └── admin/          # Admin panel
│   │   └── api/                # Next.js API proxy routes
│   ├── components/             # Reusable UI components
│   │   ├── ui/                 # Base design system
│   │   ├── auth/               # Auth forms
│   │   ├── dashboard/          # Dashboard cards & charts
│   │   ├── upload/             # Upload components
│   │   ├── analysis/           # Analysis result components
│   │   ├── report/             # Report generation
│   │   ├── charts/             # Chart wrappers
│   │   ├── layout/             # Sidebar, Navbar, AppShell
│   │   ├── farmer/             # Farmer-optimized UI
│   │   └── shared/             # Common utilities
│   ├── hooks/                  # Custom React hooks
│   ├── store/                  # Zustand stores
│   ├── services/               # API service layer
│   ├── lib/                    # Utilities, constants, validations
│   ├── types/                  # TypeScript type definitions
│   ├── context/                # React context providers
│   └── config/                 # App configuration (crops, fertilizers)
└── tests/                      # Jest test suites
```

---

## Getting Started

### Prerequisites

- Node.js >= 18.x
- npm >= 9.x or yarn
- FastAPI backend running (see backend repo)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/cropnutrient-ai-frontend.git
cd cropnutrient-ai-frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local
# Edit .env.local with your values

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1      # FastAPI backend URL
NEXT_PUBLIC_APP_URL=http://localhost:3000              # Frontend URL
NEXT_PUBLIC_S3_BUCKET=cropnutrient-ai-uploads          # AWS S3 bucket name
NEXT_PUBLIC_S3_REGION=ap-south-1                       # AWS region
NEXT_PUBLIC_CONFIDENCE_THRESHOLD=0.70                  # Min confidence threshold
NEXT_PUBLIC_ENABLE_3D_VIEWER=true                      # Toggle 3D plant viewer
NEXT_PUBLIC_ENABLE_OFFLINE_MODE=true                   # Offline upload queue
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000
```

---

## Features

### 🔬 AI Diagnosis Workflow
1. **Upload** — Drag-and-drop or mobile camera capture (JPEG/PNG)
2. **Validate** — Automatic blur detection, resolution, lighting quality check
3. **Predict** — ResNet50 CNN inference via FastAPI/SageMaker
4. **Explain** — Grad-CAM heatmap with feature importance
5. **Recommend** — Fertilizer type, dosage (kg/ha), application method
6. **Review** — Agronomist validation with star rating and correction

### 📊 Dashboard
- Total diagnoses, model accuracy, active users, pending reviews
- Weekly trend area chart
- Deficiency distribution pie chart
- Per-crop accuracy radar chart
- Recent analysis list

### 📁 Case History
- Searchable, filterable table
- Status badges: Reviewed / Pending / Corrected
- Export CSV
- Clickable rows → full analysis detail

### 📄 Reports
- Professional printable report with images + GradCAM
- One-click PDF download (jsPDF + html2canvas)
- Native Share API support
- Agronomist notes included

### 👨‍🌾 Farmer Mode
- 3-tap workflow (Crop → Photo → Result)
- Voice guidance (Web Speech API)
- Large touch targets
- Sunlight-readable UI
- Offline upload queue

### 🛡️ Admin Panel
- User management (invite, role change, disable)
- Platform analytics (monthly trends, regional breakdown)
- Model monitoring (accuracy history, per-class radar, retraining queue)
- System health dashboard

---

## Pages

| Route | Description |
|-------|-------------|
| `/login` | JWT authentication |
| `/register` | New user registration |
| `/forgot-password` | Password reset via email |
| `/dashboard` | Main analytics dashboard |
| `/upload` | Leaf image upload + diagnosis trigger |
| `/analysis/[id]` | Full diagnosis result with GradCAM, recommendations, expert review |
| `/history` | Searchable case history table |
| `/reports` | Generated PDF reports |
| `/settings` | Profile, notifications, language, security |
| `/admin` | Platform overview |
| `/admin/users` | User management |
| `/admin/analytics` | Usage analytics |
| `/admin/models` | Model monitoring & retraining |

---

## API Integration

### Backend Endpoints (FastAPI)

```
POST   /api/v1/auth/login
POST   /api/v1/auth/register
POST   /api/v1/auth/refresh
GET    /api/v1/auth/me
POST   /api/v1/upload/image
POST   /api/v1/upload/validate
POST   /api/v1/analysis/predict
GET    /api/v1/analysis/:id
GET    /api/v1/analysis          (paginated, filterable)
POST   /api/v1/analysis/:id/review
GET    /api/v1/analytics/dashboard
GET    /api/v1/analytics/model-metrics
POST   /api/v1/reports/generate/:id
GET    /api/v1/reports/:id
```

### Authentication
JWT Bearer tokens — stored in localStorage, auto-refreshed via Axios interceptor.

---

## Architecture

```
User → Next.js Frontend
         ↓
    Zustand Store (client state)
         ↓
    Service Layer (axios + interceptors)
         ↓
    FastAPI Backend (Python)
         ↓
    ResNet50 Model (AWS SageMaker)
    PostgreSQL (diagnoses, users)
    AWS S3 (leaf images, heatmaps)
```

---

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run in watch mode
npm run test:watch
```

Tests are in `tests/` covering:
- Utility functions (`tests/utils/`)
- UI components (`tests/components/`)
- Pages (`tests/pages/`)

---

## Deployment

### Vercel (Recommended)
```bash
npm run build
npx vercel deploy --prod
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment
Set all `NEXT_PUBLIC_*` env vars in your deployment platform.

---

## Supported Crops & Deficiencies

| Crop | Deficiencies Detected |
|------|----------------------|
| 🌾 Rice (Oryza sativa) | N, P, K, Fe, Zn, Healthy |
| 🌿 Wheat (Triticum aestivum) | N, P, K, Fe, Zn, Healthy |
| 🌽 Maize (Zea mays) | N, P, K, Fe, Zn, Healthy |

---

## AI Disclaimer

> ⚠️ All AI predictions are **decision-support tools only**. They should be validated by a certified agronomist before large-scale field application. The platform is not responsible for agricultural decisions made solely on AI output.

---

## License

MIT License — CropNutrient AI Team

---

*Built with ❤️ for Indian agriculture*
