# Fitness Dashboard

A comprehensive fitness tracking Progressive Web App (PWA) built with React, featuring workout planning, analytics, active session tracking with GPS, and a beautiful Glassmorphism UI.

![Fitness Dashboard](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-19.2.4-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.0.0-646CFF?logo=vite&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8)

## Features

### Phase 1: Foundation
- **Daily Stats Tracking**: Log steps, calories burned, and body weight
- **Distance Calculation**: Automatic distance calculation based on stride length
- **Local Storage**: All data stored in IndexedDB for privacy and offline access

### Phase 2: Workout Planner
- **Weekly Templates**: Create workout templates for each day of the week
- **Exercise Management**: Add, edit, and remove exercises with sets, reps, and duration
- **Progress Tracking**: Track workout completion with checkboxes
- **Workout History**: Automatic saving of workout progress at midnight

### Phase 3: Analytics & Trends
- **Workout Completion Charts**: Bar charts showing completion percentage over 7 days
- **Weight Tracking**: Line charts for weight trends over 30 days
- **Monthly Averages**: Average daily steps and calories burned
- **Glassmorphism Charts**: Beautiful transparent charts with the app's theme

### Phase 4: Active Session
- **Live GPS Tracking**: Real-time speed and pace calculation using Geolocation API
- **Stopwatch**: Track workout duration with start/stop/reset controls
- **Rest Timer**: 60-second countdown timer with haptic feedback
- **Set Counter**: Track completed sets during workouts
- **Session Summary**: View total time, distance, average speed, and sets
- **Log to Daily Stats**: Option to sync session data with daily statistics

### Phase 5: Privacy & Polish
- **PIN/Biometric Lock**: Secure your data with PIN or biometric authentication
- **Fire Streak Widget**: Animated fire effect showing consecutive days of activity
- **Data Export/Import**: Backup and restore your data as JSON files
- **Nuclear Delete**: Complete data wipe with double confirmation
- **Coral Glow Theme**: High-energy accent colors for action buttons

### PWA Features
- **Offline Support**: Service worker caches all assets for offline use
- **Installable**: Install as a standalone app on mobile and desktop
- **App Shortcuts**: Quick access to Start Workout and Log Data
- **Responsive Design**: Optimized for mobile, tablet, and desktop

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Framer Motion** - Animations for FireGlassWidget
- **IndexedDB** - Local database for all data storage
- **Geolocation API** - GPS tracking for active sessions
- **Service Worker** - Offline caching and PWA support
- **CSS3** - Glassmorphism styling with backdrop-filter

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/fitness-dashboard.git

# Navigate to the project directory
cd fitness-dashboard

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Development

```bash
# Start dev server (default: http://localhost:5173)
npm run dev

# Lint code
npm run lint

# Build for production
npm run build
```

## Project Structure

```
fitness-dashboard/
├── public/
│   ├── manifest.json          # PWA manifest
│   ├── sw.js                  # Service worker
│   ├── favicon.svg            # App icon
│   ├── icons.svg              # UI icons
│   └── fire-sprite.png        # Fire animation sprite
├── src/
│   ├── components/
│   │   ├── ActiveSession.jsx  # Live workout tracking
│   │   ├── Button.jsx         # Reusable button component
│   │   ├── Card.jsx           # Glassmorphism card
│   │   ├── CircularProgress.jsx # Progress indicator
│   │   ├── Dashboard.jsx      # Main dashboard layout
│   │   ├── DataEntryForm.jsx  # Daily stats input form
│   │   ├── FireGlassWidget.jsx # Streak display with fire animation
│   │   ├── Input.jsx          # Form input component
│   │   ├── LockScreen.jsx     # PIN/biometric authentication
│   │   ├── Settings.jsx       # App settings and data management
│   │   ├── Trends.jsx         # Analytics charts
│   │   ├── WorkoutPlanner.jsx # Workout tracking
│   │   └── WorkoutTemplateEditor.jsx # Template management
│   ├── hooks/
│   │   └── useFitnessData.js  # Custom hook for data management
│   ├── models/
│   │   ├── DailyStats.js      # Daily statistics schema
│   │   ├── WorkoutHistory.js  # Workout history schema
│   │   └── WorkoutTemplate.js # Workout template schema
│   ├── services/
│   │   └── storageService.js  # IndexedDB operations
│   ├── App.jsx                # Main app component
│   ├── App.css                # App styles
│   ├── index.css              # Global styles
│   └── main.jsx               # Entry point
├── index.html                 # HTML template
├── package.json               # Dependencies
├── vite.config.js             # Vite configuration
└── README.md                  # This file
```

## Usage

### Dashboard Tab
- View today's stats (steps, distance, calories, weight)
- See your current streak with the animated fire widget
- View overall statistics and recent entries
- Access workout completion and weight tracking charts

### Workout Tab
- Create and edit workout templates for each day
- Track workout progress with checkboxes
- View workout history

### Data Entry Tab
- Log daily steps, calories burned, and body weight
- Distance is automatically calculated based on stride length

### Settings Tab
- Configure stride length for distance calculations
- Export data as JSON backup
- Import data from backup files
- Nuclear delete to wipe all data

### Go Tab (Active Session)
- Start a live workout session
- Track real-time speed and pace with GPS
- Use stopwatch and rest timer
- Log completed sets
- Finish workout and log to daily stats

## Data Storage

All data is stored locally in your browser using IndexedDB:
- **DailyStats**: Steps, calories, distance, weight per day
- **WorkoutTemplates**: Weekly workout templates
- **WorkoutHistory**: Completed workout records
- **Settings**: User preferences (stride length, etc.)

Your data never leaves your device and is not sent to any server.

## PWA Installation

### Mobile (Android/Chrome)
1. Open the app in Chrome
2. Tap the menu (three dots)
3. Select "Add to Home screen"
4. Confirm installation

### Mobile (iOS/Safari)
1. Open the app in Safari
2. Tap the share button
3. Select "Add to Home Screen"
4. Confirm installation

### Desktop (Chrome/Edge)
1. Open the app in Chrome or Edge
2. Click the install icon in the address bar
3. Click "Install"

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Glassmorphism design inspiration from modern UI trends
- Fire sprite animation for streak tracking
- Framer Motion for smooth animations
- Vite for fast development and builds

## Contact

For questions or feedback, please open an issue on GitHub.

---

Built with ❤️ using React and Vite
