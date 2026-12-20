# Task Management App - Complete Platform

A fully functional task management platform delivered as both a website and mobile app, with a separate admin panel. Powered by Firebase backend.

## Project Structure

```
D:\TaskPro\
  .env                    # Environment variables (create from .env.example)
  firebase/               # Firebase rules and configuration
  apps/
    web/                # Next.js web application (includes admin panel)
    mobile/             # React Native mobile application
```

## Tech Stack

- **Frontend Web**: Next.js 14 with React 18, TypeScript
- **Frontend Mobile**: React Native with Expo, TypeScript
- **Backend**: Firebase (Authentication, Firestore, Cloud Storage, Cloud Functions, Realtime Database, Cloud Messaging)
- **Payments**: PayPal API, Visa/Mastercard, JazzCash, Easypaisa
- **File Storage**: Firebase Storage
- **Real-time**: Firestore snapshots + Realtime Database for online status
- **Notifications**: Firebase Cloud Messaging

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase project
- Expo CLI (for mobile: `npm install -g expo-cli`)
- Firebase Admin SDK access

## Setup Instructions

### 1. Environment Configuration

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` with your Firebase project credentials and payment gateway credentials.

### 2. Firebase Project Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable the following services:
   - Firebase Authentication (Email/Password + Google)
   - Cloud Firestore
   - Cloud Storage
   - Cloud Functions
   - Realtime Database
   - Cloud Messaging
3. Register web and mobile apps in the Firebase console
4. Download configuration files and place them in the appropriate directories

### 3. Install Dependencies

#### Web App (Next.js)

```bash
cd apps/web
npm install
```

#### Mobile App (React Native)

```bash
cd apps/mobile
npm install
npx expo install react-native-screens react-native-safe-area-context expo-font expo-image-picker expo-av
```

### 4. Initialize Firebase

The apps expect Firebase config in the standard format. Ensure your `.env` file has the correct values.

### 5. Run the Applications

#### Web App

```bash
cd apps/web
npm run dev
# App runs at http://localhost:3000
```

#### Mobile App

```bash
cd apps/mobile
npx expo start
# Scan QR code with Expo Go app or use Android/iOS simulators
```

### 6. Deployment

#### Web (Vercel/Netlify)

```bash
cd apps/web
npm run build
# Deploy the .next folder to Vercel or Netlify
```

#### Mobile (Expo)

Use Expo Go for development, or build for production:
```bash
expo build:android
expo build:ios
```

## Security

- All Firebase Security Rules are in `firebase/`
- Payment secrets are never exposed to client code
- Server-side verification via Cloud Functions
- Role-based access control in Firestore rules

## Firebase Security Rules

See `firebase/firestore.rules` and `firebase/storage.rules` for complete rules.

## Cloud Functions

Key Cloud Functions are defined in `apps/web/functions/` or can be deployed via the Firebase CLI:

```bash
firebase deploy --only functions
```

## Key Features

- **Authentication**: Sign up, login, logout, password reset
- **Role-Based Access**: Admins see admin panel; users see only their data
- **Task Management**: Create, assign, edit, delete tasks with status, priority, due date, file attachments
- **Real-time Updates**: All changes update in real time
- **Chat**: One-to-one messaging with file sharing (text, images, video, audio, ZIP)
- **Payment Gateway**: PayPal, Visa/Mastercard, JazzCash, Easypaisa, Bank Transfer
- **Online Status**: Real-time online/offline indicators with last seen
- **Admin Tools**: User management, task management, payment verification