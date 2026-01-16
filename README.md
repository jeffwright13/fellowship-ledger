# Fellowship Ledger

A browser-only, privacy-first financial management application for fellowships and community organizations. Track donations, expenses, and manage your treasury completely offline with no network dependencies.

## Features

- **100% Local & Private**: No network calls, all data stored in browser localStorage
- **Donation Tracking**: Record member contributions with payment methods
- **Expense Management**: Track costs like hosting, software licenses, and operational expenses
- **Data Import/Export**: CSV-based backup and restore functionality
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Real-time Analytics**: Visual charts showing financial trends and payment method breakdowns
- **Comprehensive Validation**: Input validation prevents data corruption
- **Full Test Coverage**: 32 unit tests ensuring reliability

## Quick Start

### For End Users (HTTP Server Required)

The application requires a local HTTP server to run properly in your browser:

#### Option 1: Using npm (Recommended)
```bash
# Clone the repository
git clone https://github.com/jeffwright13/fellowship-ledger.git
cd fellowship-ledger

# Install dependencies
npm install

# Start the development server
npm run dev

# Open your browser to http://localhost:3001
```

#### Option 2: Using Python (No npm required)
```bash
# Clone the repository
git clone https://github.com/jeffwright13/fellowship-ledger.git
cd fellowship-ledger

# Start Python HTTP server
# Python 3:
python -m http.server 8000

# Python 2:
python -m SimpleHTTPServer 8000

# Open your browser to http://localhost:8000/src/
```

#### Option 3: Using Any Static Server
- Serve the `src/` directory with any HTTP server
- Open to the root of the served directory
- Examples: `live-server` extension, `http-server` npm package, etc.

### Why HTTP Server Required

The application uses:
- **ES6 modules** for JavaScript imports
- **External CDN resources** (React, Recharts, Tailwind CSS)
- **Browser security policies** that prevent module loading from `file://` URLs

**Direct file opening (`file://`) will not work** due to browser security restrictions on ES6 modules.

### For Developers

#### Prerequisites
- Node.js (version 16 or higher)
- npm (comes with Node.js)

#### Installation & Running

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fellowship-ledger
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` (or the URL shown in your terminal)

## Usage Guide

### Adding Transactions

1. **Navigate to Transactions** - Click "Transactions" in the sidebar
2. **Fill out the form**:
   - Select Type: Donation or Expense
   - Enter Date and Amount
   - For donations: Add person name and payment method
   - Add category and optional notes
3. **Click "Add Transaction"**

### Managing Data

- **Export Data**: Click "Export CSV" to download a backup file
- **Import Data**: Click "Import CSV" to restore from a backup
- **View Raw Data**: Use "System Data" to directly edit the CSV format
- **Factory Reset**: Clear all data and start fresh (use with caution!)

### Viewing Analytics

- **Overview Dashboard**: See total donations, expenses, and balance
- **Monthly Trends**: Bar chart showing income vs expenses over time
- **Payment Methods**: Pie chart breaking down donation sources

## Data Format

The application stores data in CSV format with these columns:
```
Date,Type,Amount,Person,Method,Category,Notes
```

- **Date**: YYYY-MM-DD format
- **Type**: DONATION or EXPENSE
- **Amount**: Positive decimal number
- **Person**: Optional donor name (e.g., "John D.")
- **Method**: Payment method (Venmo, PayPal, Zelle, Check, Cash, Other)
- **Category**: Description of the transaction
- **Notes**: Optional additional details

## Development

### Project Structure
```
fellowship-ledger/
├── src/
│   ├── App.tsx          # Main React component
│   ├── types.ts         # TypeScript type definitions
│   ├── index.tsx        # React entry point
│   └── index.html       # HTML template
├── test/
│   ├── App.test.tsx     # Component tests
│   ├── csvUtils.test.ts # CSV parsing tests
│   ├── validation.test.ts # Form validation tests
│   └── setup.ts         # Test configuration
├── package.json         # Dependencies and scripts
├── vite.config.ts       # Vite build configuration
└── vitest.config.ts     # Test configuration
```

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests once
npm run test:run
```

## Building & Distribution

### Creating a Distributable Package

To create a standalone package for distribution:

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Locate the built files**
   - The built application is in the `src/dist/` directory
   - `src/dist/index.html` is the main entry point
   - All assets are bundled and self-contained

3. **Package for distribution**
   ```bash
   # Create a ZIP file for distribution
   zip -r fellowship-ledger.zip src/dist/
   ```

### Distribution Options

**Option 1: Static Hosting**
- Deploy the `src/dist/` folder to any static hosting service
- GitHub Pages, Netlify, Vercel, or similar services
- Works with proper HTTP serving

**Option 2: Local HTTP Server**
- Users need to serve the files with a local HTTP server
- Cannot open `index.html` directly due to ES6 module restrictions
- Use any of the server options from the Quick Start section

**Option 3: Development Mode**
- For development or testing:
- ```bash
  npm run preview  # Serves the built app locally
  ```

### Important Note on Browser Security

The built application **requires an HTTP server** and cannot be opened directly from the filesystem due to:
- ES6 module security restrictions
- External CDN dependencies
- Browser CORS policies

This is standard practice for modern web applications using JavaScript modules.

### Verification

After building, verify the package works:
1. Serve `src/dist/` with an HTTP server (see Quick Start options)
2. Open the served URL in your browser
3. Test adding transactions and viewing analytics
4. Verify data import/export functionality
5. Confirm responsive design on different screen sizes

### Running Tests

The application includes comprehensive unit tests:

```bash
# Run all tests
npm run test:run

# Run tests in watch mode
npm run test

# Run tests with visual interface
npm run test:ui
```

Test coverage includes:
- CSV parsing and serialization
- Form validation logic
- React component interactions
- Error handling scenarios

## Privacy & Security

- **No Data Transmission**: All data stays in your browser
- **Local Storage**: Data persisted using browser localStorage
- **No Tracking**: No analytics, cookies, or external services
- **Open Source**: Full transparency in code and data handling

## Browser Compatibility

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm run test:run`
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For issues, questions, or contributions, please use the GitHub issue tracker.
