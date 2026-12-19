# Pocket Expense Manager (Calculator App)

A comprehensive React Native expense manager built with Expo that helps users track and manage their personal finances. The app provides a complete solution for monitoring income, expenses, budgets, and spending patterns across different categories.

## 🎯 Project Overview

**Pocket Expense Manager** is a full-featured personal finance application designed to help users gain control over their money. It offers real-time balance tracking, detailed transaction history, category-based budgeting, visual spending charts, and smart insights to improve financial health.

**Alternative Name**: Calculator App - The app also serves as a powerful financial calculator tool that can track expenses, calculate budgets, and provide spending analytics.

## ✨ Key Features

### Core Functionality
- **Dashboard Overview**: Complete financial snapshot showing current balance, total income, total expenses, and recent activity
- **Transaction Management**: Add, view, edit, and delete income/expense transactions with full details (amount, category, description, date)
- **Category Budgeting**: Track spending across 6 predefined categories:
  - 🥑 Food & Dining
  - 🚕 Transportation
  - 🛍️ Shopping
  - 💡 Bills & Utilities
  - 💊 Health & Wellness
  - ✨ Other
- **Weekly Spending Chart**: Visual representation of spending patterns over time
- **Balance Tracking**: Real-time calculation of net balance (income - expenses)

### Advanced Features
- **Category Breakdown**: View expense distribution by category with percentages
- **Recent Activity Feed**: Chronological transaction history with filtering options
- **Local Persistence**: All transactions saved to device storage using AsyncStorage
- **Smart Defaults**: Pre-loaded sample transactions for quick onboarding
- **Financial Calculations**: Automatic balance updates and spending summaries

## 🏗️ Technical Architecture

### Project Structure
```
calculator-app/
├── App.js                 # Main app component with expense tracking logic
├── AppEntry.js           # Application entry point
├── index.js              # React Native entry file
├── HOW-TO-RUN.md         # Setup instructions
├── package.json          # Dependencies and scripts
└── android/              # Android native code
    ├── app/
    │   └── src/
    │       └── main/
    │           └── java/
    │               └── com/example/calculatorapp/
    │                   ├── MainActivity.kt
    │                   └── MainApplication.kt
```

### Tech Stack
- **Framework**: React Native with Expo SDK 58+
- **UI Library**: React Native core components
- **Storage**: AsyncStorage for local persistence
- **Language**: JavaScript (ES6+)
- **Build Tools**: Babel, Metro Bundler
- **Node Version**: 22.13.0 or later

### Core Components
- **Dashboard**: Main overview screen with balance cards and charts
- **ActivityList**: Transaction history with filter options
- **BudgetProgress**: Category-wise budget visualization
- **AddTransactionForm**: Modal for adding new income/expenses
- **CategoryIcons**: Category selection with emoji-based visual indicators

## 🚀 Getting Started

### Prerequisites
- Node.js 22.13.0 or later
- npm or yarn package manager
- Android Studio (for Android development) or Xcode (for iOS)
- Expo Go app (for mobile testing on physical devices)

### Installation

```powershell
cd C:\Users\umair\OneDrive\Desktop\workspace\calculator-app
npm install
```

### Running the App

**Development Mode:**
```powershell
npm start
```

Then:
- Scan the QR code with Expo Go app on your phone
- Press `a` to open in Android emulator
- Press `i` to open in iOS simulator (macOS only)

**Platform-Specific Commands:**
```powershell
# Start Expo and open Android automatically
npm run android

# Start Expo and open iOS automatically
npm run ios

# Start for web browser
npm run web

# Clear cache and restart (useful if connection issues occur)
npx expo start --tunnel --clear
```

### Production Build

To build for production:

**Android APK:**
```powershell
eas build -p android --profile preview
```

**iOS App Store:**
```powershell
eas build -p ios --profile production
```

## 📊 Project Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo development server with QR code |
| `npm run android` | Build and launch on Android device/emulator |
| `npm run ios` | Build and launch on iOS simulator/device |
| `npm run web` | Launch in web browser (Expo Web) |
| `npm test` | Run tests if configured |
| `npm run lint` | Check code quality with linters |

## 🎨 User Interface

### Color Scheme
The app uses a clean, modern color palette:
- **Primary**: Deep Green (#233E32)
- **Accent**: Lime Green (#B9F36A)
- **Background**: Off-white (#F6F8F5)
- **Text**: Dark (#18221F)
- **Muted Text**: Gray (#8B9691)

### Categories Display
Each category has a distinctive emoji and color:
- Food 🥑 - Green background
- Transport 🚕 - Blue background
- Shopping 🛍️ - Pink background
- Bills 💡 - Orange background
- Health 💊 - Teal background
- Other ✨ - Purple background

## 📝 Development Guidelines

### Adding New Features
1. Follow React Native component patterns
2. Maintain consistency with existing UI components
3. Update state management in App.js as needed
4. Test on both Android and iOS platforms
5. Ensure AsyncStorage operations are properly handled

### Code Style
- Use functional React components with hooks (useState, useEffect, useMemo)
- Keep components small and focused on single responsibilities
- Use meaningful variable and function names
- Add comments for complex logic

## 📱 Platform Support

- **Android**: Fully supported (API 21+)
- **iOS**: Fully supported (iOS 13+)
- **Web**: Supported via Expo Web (development only)

## 🔄 Data Flow

```
User Input → Form Validation → State Update → AsyncStorage → UI Re-render
                          ↓
                   Financial Calculations
                          ↓
                   Charts/Analytics Generation
```

## 🔒 Privacy & Security

- All data stored locally on user's device
- No cloud synchronization (privacy-first design)
- No external APIs or analytics tracking
- AsyncStorage encrypted not used; consider adding for production

## 🤝 Contributing

To contribute to this project:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and lint checks
5. Submit a pull request

## 📄 License

This project is part of Microsoft's portfolio and follows open source licensing guidelines.

## 🆘 Troubleshooting

### Common Issues

**Expo QR Code Not Scanning:**
```powershell
# Stop server with Ctrl+C
npx expo start --tunnel --clear
# Then scan the new QR code
```

**Metro Bundler Cache Issues:**
```powershell
# Clear cache and restart
rm -rf node_modules/.cache
npm start
```

**AsyncStorage Not Working:**
- Ensure device is running latest OS version
- Clear app data and reinstall if needed

## 📞 Support

For issues or questions:
1. Check [HOW-TO-RUN.md](./HOW-TO-RUN.md) for detailed setup
2. Review the React Native and Expo documentation
3. Create an issue on the repository

---

**Built with ❤️ using React Native and Expo**
