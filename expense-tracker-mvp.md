# Expense Tracker App - MVP Requirements

## Project Overview

Build a privacy-focused expense tracking web application that processes bank statement PDFs, categorizes transactions, and provides monthly spending analytics. The app is designed for personal use only, with maximum privacy - no raw transaction data is stored, only monthly aggregates.

---

## Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **UI Library**: shadcn/ui components
- **Styling**: Tailwind CSS with custom Sage Slate color palette
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod validation
- **Routing**: React Router v6
- **Date Handling**: date-fns
- **State Management**: React Context API
- **Theme**: Light/Dark mode toggle with persistence

### Backend (Serverless)
- **Platform**: Firebase
- **Authentication**: Firebase Auth (Email/Password only)
- **Database**: Firestore (NoSQL)
- **Functions**: Firebase Cloud Functions (Python 3.11)
- **PDF Processing**: pdfplumber + regex patterns
- **Hosting**: Firebase Hosting or Vercel

### Key Dependencies

**Frontend**:
- react, react-dom, react-router-dom
- firebase SDK
- recharts, lucide-react
- date-fns
- react-hook-form, zod
- shadcn/ui (Radix UI components)
- tailwindcss, autoprefixer, postcss

**Backend (Cloud Functions)**:
- functions-framework
- firebase-admin
- pdfplumber
- python-dateutil

---

## Core Features

### 1. Authentication & Security

**Requirements**:
- Implement Firebase Email/Password authentication
- Only allow login with pre-configured email (hardcoded in Firebase rules)
- Protected routes - redirect to login if not authenticated
- Auto-logout after 30 minutes of inactivity (optional)
- Secure session management with Firebase tokens

**Pages**:
- Login page with email/password form
- No signup page (single user app)
- Password reset via email link

**Security Rules**:
- Firestore security rules must restrict all data access to authenticated user's UID only
- No public read/write access anywhere

---

### 2. PDF Upload & Processing

**Requirements**:
- Drag-and-drop or click-to-upload interface for PDF files
- Support multiple PDFs in one upload session
- File validation (PDF only, max 10MB per file)
- Upload PDFs to Firebase Cloud Function via HTTP endpoint
- Process PDFs server-side (never stored permanently)
- Delete PDFs immediately after extraction

**PDF Parsing**:
- Use pdfplumber to extract text from PDFs
- Implement bank-specific regex patterns for:
  - HDFC Bank
  - ICICI Bank
  - SBI (State Bank of India)
  - Axis Bank
  - Kotak Mahindra Bank
- Extract fields: Date, Description, Amount, Debit/Credit indicator, Balance
- Handle different date formats (DD/MM/YYYY, DD-MM-YYYY, etc.)
- Parse amounts with Indian number formatting (1,23,456.78)

**Error Handling**:
- Show clear error messages if PDF cannot be parsed
- Allow retry with different bank selection
- Log parsing failures for debugging

**UI Components**:
- File upload dropzone with visual feedback
- Progress indicator during processing
- Success/error toast notifications
- List of uploaded files with status

---

### 3. Transaction Review & Categorization

**Requirements**:
- Display extracted transactions in an editable table before saving
- Allow editing of any field (date, description, amount, type)
- Delete incorrectly parsed transactions
- Assign categories to each transaction manually or in bulk
- Search/filter transactions by description or amount
- Visual indication for uncategorized transactions
- Save only aggregated category totals to Firestore
- Discard raw transaction data after categorization

**Categorization UI**:
- Dropdown or modal to select category for each transaction
- Bulk select checkbox for multiple transactions
- Apply category to all selected transactions
- Category search/filter in selection UI
- Keyboard shortcuts for quick categorization (1-9 for frequent categories)

**Validation**:
- All transactions must be categorized before saving
- Warn user if uncategorized transactions remain
- Confirm before discarding reviewed data

**Table Features**:
- Sortable columns (date, amount, description)
- Inline editing
- Color coding by debit/credit
- Amount formatting with currency symbol

---

### 4. Category Management

**Requirements**:
- Pre-load default categories on first app use
- Allow creating custom categories
- Edit category names, colors, and icons
- Delete unused categories (with warning if has transactions)
- Color picker with Sage Slate palette presets
- Emoji/icon picker for category icons

**Default Categories** (pre-loaded):
1. 💰 Income (Salary, Freelance, Other Income) - #8B9D83
2. 🍔 Food & Dining (Restaurants, Groceries, Food Delivery) - #A8B89D
3. 🚗 Transport (Fuel, Uber/Ola, Public Transport) - #5D9C9F
4. 🛍️ Shopping (Clothing, Electronics, Online Shopping) - #D4A574
5. 🏠 Utilities (Electricity, Water, Internet, Phone) - #8FA8A3
6. 🎬 Entertainment (Movies, Subscriptions, Events) - #B8A89A
7. 🏥 Healthcare (Doctor, Medicines, Insurance) - #9FA8B8
8. 📚 Education (Books, Courses, Fees) - #A89FB8
9. ✈️ Travel (Flights, Hotels, Vacation) - #5D7C9F
10. 💳 EMI/Loans (Loan payments, Credit card bills) - #9F5D5D
11. 🎁 Gifts & Donations - #9D8B83
12. 📱 Subscriptions (Netflix, Spotify, etc.) - #83899D
13. 🔧 Maintenance & Repairs - #9D9583
14. 💼 Others - #A3A8A3

**Category Management UI**:
- Settings page section for category CRUD
- Grid/list view of all categories with preview
- Modal for add/edit category
- Confirmation dialog before delete
- Disable delete if category has transactions in any month

---

### 5. Manual Person-to-Person Tracking

**Requirements**:
- Add manual entries for money lent to or borrowed from people
- No phone numbers or UPI IDs stored - names only
- Store entries per month for easy tracking
- Mark entries as "settled" when paid back
- Calculate net balance per person across all months
- Filter view by person name or month

**Entry Fields**:
- **Name**: Text input (free form, autocomplete from previous entries)
- **Amount**: Number input (positive values only)
- **Date**: Date picker
- **Type**: Radio buttons ("They owe me" / "I owe them")
- **Note**: Optional text area for description
- **Settled**: Checkbox (can be toggled later)

**UI Components**:
- Add P2P entry button (modal form)
- Table view of all P2P entries for selected month
- Filter/search by name
- Summary card showing net balance per person
- "Mark as Settled" button for each entry
- Visual distinction between "owe me" and "I owe" entries

**Calculations**:
- Monthly net adjustment = (they owe me total) - (I owe them total)
- Per-person net = sum of all entries for that person across months
- Settled entries excluded from net calculations

---

### 6. Monthly Dashboard

**Requirements**:
- Show financial summary for selected month
- Month selector to navigate between months (dropdown or arrows)
- Display key metrics with comparison to previous month
- Show top 5 expense categories for the month
- Visual indicators (green/red) for positive/negative changes
- Empty state if no data for selected month

**Summary Cards** (4 main cards):
1. **Total Income**
   - Display total income for the month
   - Percentage change from previous month
   - Green if increased, red if decreased
   
2. **Total Expenses**
   - Display total expenses for the month
   - Percentage change from previous month
   - Green if decreased, red if increased
   
3. **Net Expenses** (Expenses ± Manual Adjustments)
   - Total expenses + net P2P adjustments
   - Show breakdown tooltip (expenses + adjustments)
   
4. **Net Savings** (Income - Net Expenses)
   - Savings for the month
   - Percentage of income saved
   - Trend indicator

**Additional Stats**:
- Top 5 expense categories (name, amount, percentage of total)
- Quick comparison section showing month-over-month changes
- Highlight anomalies (unusual spending in any category)

**Month Selector**:
- Dropdown showing all months with data
- Previous/Next arrows for navigation
- Default to current month or most recent uploaded month

---

### 7. Analytics & Visualizations

**Requirements**:
- Interactive, responsive charts built with Recharts
- Color-coded using category colors
- Tooltips on hover showing exact values
- Legend for all multi-series charts
- Export chart data as CSV option

**Chart 1: Category Breakdown (Doughnut Chart)**
- Show expense distribution by category for selected month
- Display percentage and amount in tooltip
- Click to filter other views by category
- Color-coded by category colors
- Center text showing total expenses

**Chart 2: Income vs Expenses Trend (Line Chart)**
- X-axis: Last 6 or 12 months
- Y-axis: Amount
- Two lines: Income (green) and Expenses (red)
- Show crossing points (months with deficit)
- Dot markers for each data point
- Grid lines for readability

**Chart 3: Monthly Savings (Bar Chart)**
- X-axis: Last 6 or 12 months
- Y-axis: Savings amount
- Bars colored green (positive) or red (negative)
- Horizontal line at zero
- Hover shows exact savings amount

**Chart 4: Month-to-Month Comparison (Side-by-side bars)**
- Select two months to compare
- Category-wise breakdown
- Grouped bars for each category
- Percentage change labels
- Filter to show only changed categories

**Chart 5: Category Trends (Multi-line Chart)**
- Select 1-5 categories to track over time
- One line per category
- X-axis: Last 6-12 months
- Y-axis: Amount spent in category
- Legend with category names and colors

**Analytics Page Layout**:
- Grid layout (2 columns on desktop, 1 on mobile)
- Filter controls at top (date range, category selection)
- Each chart in a card with title and export button
- Responsive design for all screen sizes

---

### 8. Data Management

**Requirements**:
- View all monthly summaries in a list/table
- Edit manual P2P adjustments for any month
- Delete entire month's data with confirmation
- Export monthly summary as CSV or JSON
- No access to raw transaction data (by design)

**Monthly Summaries View**:
- Table showing all months with data
- Columns: Month, Income, Expenses, Net Expenses, Savings
- Click row to view detailed month view
- Edit/Delete icons for each month

**Export Options**:
- Export single month as CSV/JSON
- Export all data as CSV/JSON
- Include categories breakdown in export
- Download file to user's device

**Delete Functionality**:
- Confirmation modal before deletion
- Warning that data cannot be recovered
- Option to export before deleting
- Update dashboard after deletion

---

### 9. Settings & Preferences

**Requirements**:
- Centralized settings page with sections
- Save preferences to Firestore user profile
- Apply preferences immediately across app

**Settings Sections**:

**Appearance**:
- Theme toggle: Light / Dark mode
- Persist theme selection in Firestore and localStorage
- Apply theme to entire app including charts

**Categories**:
- Link to category management section
- Show count of categories
- Quick add category button

**Display Preferences**:
- Date format selector: DD/MM/YYYY or MM/DD/YYYY
- Currency symbol position: Before (₹100) or After (100₹)
- Default month view: Current month or Last uploaded month
- Number format: Indian (1,23,456.78) or International (123,456.78)

**Data & Privacy**:
- Export all data button
- Delete all data button (with confirmation)
- View privacy policy (inline text explaining what's stored)
- Data storage summary (e.g., "3 months of data, 247 categories")

**Account**:
- Display email (read-only)
- Change password button (Firebase auth flow)
- Logout button
- Danger zone: Delete account (requires confirmation)

---

### 10. UI/UX Requirements

**Design System**:
- **Color Palette** (Sage Slate):
  - Primary: #8B9D83 (Sage Green)
  - Secondary: #5D9C9F (Slate Blue)
  - Accent: #D4A574 (Warm Sand)
  - Neutral: #A3A8A3 (Cool Gray)
  - Background Light: #F5F5F0
  - Background Dark: #2A2D2A
  - Text Light: #3A3A3A
  - Text Dark: #E5E5E0

**Typography**:
- Font family: Inter or System UI
- Headings: 600-700 weight
- Body: 400 weight
- Code/numbers: Monospace font

**Spacing**:
- Use Tailwind's spacing scale (4px base)
- Consistent padding/margin across components
- Card padding: 24px (6 in Tailwind)
- Button padding: 12px 24px (3 6 in Tailwind)

**Responsive Breakpoints**:
- Mobile: < 640px (1 column layouts)
- Tablet: 640px - 1024px (2 column layouts)
- Desktop: > 1024px (3 column layouts for dashboard)

**Interactions**:
- Smooth transitions (200ms default)
- Hover states on all interactive elements
- Focus states for keyboard navigation
- Loading spinners for async operations (minimum 300ms display)
- Skeleton loaders for data fetching
- Toast notifications for actions (3s duration)

**Animations**:
- Fade in for modals (200ms)
- Slide in for side panels (300ms)
- Bounce for success actions
- Shake for error actions
- Skeleton pulse for loading states

**Accessibility**:
- ARIA labels on all interactive elements
- Keyboard navigation support (Tab, Enter, Escape)
- Focus trap in modals
- Color contrast ratio > 4.5:1
- Screen reader friendly

**Error States**:
- Form validation errors inline
- Network error toast with retry button
- 404 page for invalid routes
- Empty states with helpful instructions

**Empty States**:
- Illustrations or icons
- Clear heading explaining what's missing
- Call-to-action button
- Example: "No data for this month. Upload a bank statement to get started."

**Loading States**:
- Skeleton loaders for initial data fetch
- Spinner for button actions
- Progress bar for file uploads
- Disable interactions during loading

---

## Data Storage Structure

### Firestore Collections

```
users/
  └── {userId}/
      ├── profile/
      │   └── document containing:
      │       - email: string
      │       - createdAt: timestamp
      │       - preferences: {
      │           theme: "light" | "dark"
      │           dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY"
      │           currencyPosition: "before" | "after"
      │           defaultView: "current" | "latest"
      │           numberFormat: "indian" | "international"
      │         }
      │
      ├── categories/
      │   └── document containing:
      │       - list: array of {
      │           id: string (unique)
      │           name: string
      │           color: string (hex)
      │           icon: string (emoji)
      │           isDefault: boolean
      │           createdAt: timestamp
      │         }
      │
      ├── monthly_summaries/
      │   └── {monthYear} (e.g., "2026-01")
      │       └── document containing:
      │           - income: number
      │           - expenses: number
      │           - manualAdjustments: number (net from P2P)
      │           - netExpenses: number (expenses ± adjustments)
      │           - savings: number (income - netExpenses)
      │           - categories: {
      │               [categoryId]: number (amount spent)
      │             }
      │           - topExpenses: array of {
      │               categoryId: string
      │               categoryName: string
      │               amount: number
      │               percentage: number
      │             }
      │           - lastUpdated: timestamp
      │
      └── person_to_person/
          └── {monthYear}
              └── document containing:
                  - entries: array of {
                      id: string (unique)
                      name: string
                      amount: number
                      date: string (ISO format)
                      type: "they_owe_me" | "i_owe_them"
                      note: string
                      settled: boolean
                      settledAt: timestamp | null
                      createdAt: timestamp
                    }
                  - netBalance: number (calculated)
```

---

## Firebase Configuration

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is authenticated
    function isSignedIn() {
      return request.auth != null;
    }
    
    // Helper function to check if accessing own data
    function isOwner(userId) {
      return isSignedIn() && request.auth.uid == userId;
    }
    
    // User data - only owner can access
    match /users/{userId}/{document=**} {
      allow read, write: if isOwner(userId);
    }
    
    // Deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Firebase Cloud Function (PDF Processing)

**Endpoint**: `POST /processPDF`

**Purpose**: Extract transactions from uploaded PDF bank statement

**Implementation Requirements**:
- Accept PDF file in request body (multipart/form-data)
- Accept bank name parameter to select appropriate parser
- Extract text using pdfplumber
- Apply bank-specific regex patterns
- Return JSON array of transactions
- Delete PDF from memory after processing
- Handle errors gracefully with detailed messages

**Response Format**:
```json
{
  "success": true,
  "transactions": [
    {
      "date": "2026-01-15",
      "description": "SWIGGY ORDER",
      "amount": 450.00,
      "type": "debit",
      "balance": 42350.00
    }
  ],
  "metadata": {
    "bankName": "HDFC",
    "totalTransactions": 45,
    "startDate": "2026-01-01",
    "endDate": "2026-01-31",
    "accountNumber": "****1234" (masked)
  }
}
```

**Error Handling**:
- Return 400 for invalid file format
- Return 422 for unparseable PDF
- Return 500 for server errors
- Include error message and suggestions

---

## Implementation Guide

### Phase 1: Project Setup
1. Initialize React + Vite project
2. Install and configure Tailwind CSS
3. Setup shadcn/ui components
4. Configure Firebase project (Auth, Firestore, Functions)
5. Setup environment variables
6. Create basic folder structure
7. Configure React Router
8. Implement theme provider (light/dark mode)

### Phase 2: Authentication
1. Create login page UI
2. Implement Firebase email/password auth
3. Setup protected routes with redirect
4. Create auth context for global state
5. Implement auto-logout on inactivity
6. Add password reset functionality
7. Setup Firestore security rules
8. Test authentication flow

### Phase 3: PDF Upload & Processing
1. Create file upload component with drag-and-drop
2. Setup Firebase Cloud Function for PDF processing
3. Implement bank parser for HDFC (template for others)
4. Test PDF upload and processing flow
5. Add bank selection UI
6. Implement error handling and retries
7. Create progress indicators
8. Test with multiple bank statements

### Phase 4: Transaction Review & Categorization
1. Create transaction table component
2. Implement inline editing functionality
3. Add bulk selection with checkboxes
4. Create category assignment UI (modal or dropdown)
5. Implement search/filter functionality
6. Add validation for uncategorized transactions
7. Create aggregation logic (category totals)
8. Save aggregated data to Firestore
9. Test categorization workflow end-to-end

### Phase 5: Category Management
1. Create default categories in Firestore on first use
2. Build category management UI (CRUD)
3. Implement color picker with presets
4. Add emoji/icon selector
5. Validate category deletion (check usage)
6. Test category customization
7. Ensure category changes reflect in charts

### Phase 6: Manual P2P Tracking
1. Create P2P entry form (modal)
2. Implement add/edit/delete functionality
3. Build P2P entries table view
4. Add filter by name and month
5. Implement "Mark as Settled" functionality
6. Calculate and display net balances
7. Integrate P2P adjustments with monthly summaries
8. Test P2P tracking workflow

### Phase 7: Monthly Dashboard
1. Create dashboard layout
2. Build summary cards with metrics
3. Implement month selector (dropdown + arrows)
4. Fetch and display monthly summary data
5. Calculate and show percentage changes
6. Display top 5 expense categories
7. Add visual indicators (green/red)
8. Handle empty state for new months
9. Make dashboard responsive

### Phase 8: Analytics & Charts
1. Setup Recharts library
2. Create Category Breakdown (Doughnut Chart)
3. Create Income vs Expenses Trend (Line Chart)
4. Create Monthly Savings (Bar Chart)
5. Create Month Comparison (Grouped Bar Chart)
6. Create Category Trends (Multi-line Chart)
7. Implement chart interactions (tooltips, legends)
8. Add data export functionality for charts
9. Make charts responsive
10. Test all charts with various data scenarios

### Phase 9: Settings & Data Management
1. Create settings page layout
2. Implement theme toggle with persistence
3. Add display preferences (date format, currency)
4. Create monthly summaries list view
5. Implement data export (CSV/JSON)
6. Add delete month functionality
7. Implement change password flow
8. Add logout functionality
9. Create privacy policy section
10. Test all settings and preferences

### Phase 10: UI Polish & Testing
1. Implement loading states (skeletons, spinners)
2. Add toast notifications for all actions
3. Create empty states for all views
4. Implement error boundaries
5. Add keyboard shortcuts
6. Ensure full responsive design
7. Test accessibility (keyboard nav, screen reader)
8. Cross-browser testing
9. Performance optimization
10. Final UI polish

### Phase 11: Deployment
1. Build production version
2. Deploy Cloud Function to Firebase
3. Deploy frontend to Firebase Hosting or Vercel
4. Configure custom domain (optional)
5. Test deployed app end-to-end
6. Setup Firebase monitoring and logs
7. Document deployment process

---

## Testing Checklist

### Authentication
- [ ] Login with correct credentials
- [ ] Login with incorrect credentials
- [ ] Password reset flow
- [ ] Auto-logout after inactivity
- [ ] Protected routes redirect to login
- [ ] Session persistence across refreshes

### PDF Processing
- [ ] Upload single PDF successfully
- [ ] Upload multiple PDFs at once
- [ ] Handle unsupported file types
- [ ] Parse HDFC statement correctly
- [ ] Parse ICICI statement correctly
- [ ] Parse SBI statement correctly
- [ ] Handle corrupted PDFs gracefully
- [ ] Display parsing errors clearly

### Transaction Categorization
- [ ] View all extracted transactions
- [ ] Edit transaction details
- [ ] Delete incorrect transactions
- [ ] Assign category to single transaction
- [ ] Bulk assign category to multiple transactions
- [ ] Search/filter transactions
- [ ] Prevent saving with uncategorized transactions
- [ ] Verify aggregated data after save

### Category Management
- [ ] View all categories
- [ ] Create new category
- [ ] Edit category name and color
- [ ] Delete unused category
- [ ] Prevent deleting category with transactions
- [ ] Custom color selection
- [ ] Emoji icon selection

### Manual P2P Tracking
- [ ] Add new P2P entry
- [ ] Edit existing entry
- [ ] Delete entry
- [ ] Mark entry as settled
- [ ] Filter by person name
- [ ] View net balance per person
- [ ] Verify integration with monthly summary

### Dashboard
- [ ] View current month summary
- [ ] Navigate to previous months
- [ ] View empty state for new month
- [ ] Verify summary calculations (income, expenses, savings)
- [ ] Check percentage change calculations
- [ ] View top 5 expense categories

### Analytics
- [ ] Category breakdown chart displays correctly
- [ ] Income vs expenses trend shows 6 months
- [ ] Monthly savings chart color-coded correctly
- [ ] Month comparison shows differences
- [ ] Category trends track selected categories
- [ ] Chart tooltips display accurate values
- [ ] Export chart data as CSV

### Settings
- [ ] Toggle theme (light/dark)
- [ ] Theme persists across sessions
- [ ] Change date format
- [ ] Change currency position
- [ ] Export all data
- [ ] Delete month data
- [ ] Change password
- [ ] Logout

### Responsive Design
- [ ] Mobile view (< 640px)
- [ ] Tablet view (640px - 1024px)
- [ ] Desktop view (> 1024px)
- [ ] All charts responsive
- [ ] Modals work on mobile
- [ ] Navigation accessible on all devices

### Accessibility
- [ ] Keyboard navigation works
- [ ] Focus states visible
- [ ] ARIA labels present
- [ ] Color contrast sufficient
- [ ] Screen reader compatible

### Performance
- [ ] Initial load < 3 seconds
- [ ] PDF processing completes in reasonable time
- [ ] Charts render smoothly
- [ ] No lag when switching months
- [ ] Firestore queries optimized

---

## Key Privacy & Security Points

**What IS Stored**:
- Email address (for authentication only)
- Monthly aggregated totals (income, expenses, savings)
- Category-wise spending totals per month
- Manual P2P entries (name, amount, date, type, note)
- User preferences (theme, date format, etc.)

**What is NOT Stored**:
- Original PDF files (deleted after processing)
- Raw transaction descriptions or merchant names
- Exact transaction timestamps (only dates in aggregate)
- Bank account numbers or sensitive banking details
- Phone numbers or UPI IDs
- Any personally identifiable information beyond email

**Security Measures**:
- All data accessible only by authenticated user's UID
- HTTPS enforced on all connections
- Firestore security rules prevent unauthorized access
- Cloud Functions run in isolated environment
- No third-party analytics or tracking scripts
- No data shared with any external services

---

## Firestore Query Examples

### Fetch Monthly Summary
```javascript
// Get summary for specific month
const summaryRef = doc(db, `users/${userId}/monthly_summaries/${monthYear}`);
const summarySnap = await getDoc(summaryRef);
const summary = summarySnap.data();
```

### Fetch All Months
```javascript
// Get all monthly summaries
const summariesRef = collection(db, `users/${userId}/monthly_summaries`);
const summariesSnap = await getDocs(summariesRef);
const allSummaries = summariesSnap.docs.map(doc => ({
  month: doc.id,
  ...doc.data()
}));
```

### Save Monthly Summary
```javascript
// Save aggregated data for a month
const summaryRef = doc(db, `users/${userId}/monthly_summaries/${monthYear}`);
await setDoc(summaryRef, {
  income: totalIncome,
  expenses: totalExpenses,
  manualAdjustments: netP2P,
  netExpenses: totalExpenses + netP2P,
  savings: totalIncome - (totalExpenses + netP2P),
  categories: categoryTotals, // { categoryId: amount }
  topExpenses: topFive, // [{ categoryId, name, amount, percentage }]
  lastUpdated: serverTimestamp()
});
```

### Fetch P2P Entries
```javascript
// Get P2P entries for specific month
const p2pRef = doc(db, `users/${userId}/person_to_person/${monthYear}`);
const p2pSnap = await getDoc(p2pRef);
const entries = p2pSnap.data()?.entries || [];
```

### Add P2P Entry
```javascript
// Add new P2P entry to existing month
const p2pRef = doc(db, `users/${userId}/person_to_person/${monthYear}`);
const newEntry = {
  id: generateId(),
  name: "Rahul",
  amount: 5000,
  date: "2026-01-15",
  type: "they_owe_me",
  note: "Dinner split",
  settled: false,
  createdAt: serverTimestamp()
};

await updateDoc(p2pRef, {
  entries: arrayUnion(newEntry)
});
```

### Fetch Categories
```javascript
// Get all categories
const categoriesRef = doc(db, `users/${userId}/categories/list`);
const categoriesSnap = await getDoc(categoriesRef);
const categories = categoriesSnap.data()?.list || [];
```

---

## Component Structure Overview

### Pages
- `/login` - Login page
- `/dashboard` - Main dashboard (monthly summary)
- `/upload` - PDF upload and processing
- `/review/:monthYear` - Transaction review and categorization
- `/analytics` - Charts and visualizations
- `/p2p` - Person-to-person tracking
- `/data` - Monthly summaries list
- `/settings` - App settings
- `/categories` - Category management

### Shared Components
- `Navbar` - Top navigation with month selector and user menu
- `ThemeProvider` - Dark/light mode context
- `ProtectedRoute` - Auth wrapper for private routes
- `FileUpload` - Drag-and-drop file upload
- `TransactionTable` - Editable transaction list
- `CategoryPicker` - Category selection dropdown/modal
- `SummaryCard` - Metric display card
- `MonthSelector` - Month navigation component
- `Charts/*` - Individual chart components
- `Toast` - Notification system
- `Modal` - Reusable modal wrapper
- `Button` - Primary UI button
- `Input` - Form input fields
- `Select` - Dropdown select
- `LoadingSpinner` - Loading indicator
- `EmptyState` - No data placeholder

---

## Environment Variables

Create `.env` file in project root:

```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_CLOUD_FUNCTION_URL=https://region-project.cloudfunctions.net/processPDF
```

---

## Development Workflow

1. Start by implementing authentication and protected routing
2. Create the PDF upload interface and connect to Cloud Function
3. Build transaction review and categorization UI
4. Implement category management
5. Create dashboard with summary cards
6. Add all charts and analytics
7. Implement P2P tracking
8. Build settings and data management
9. Polish UI/UX with loading states, animations, error handling
10. Test thoroughly with real bank statements
11. Deploy to Firebase Hosting
12. Monitor and iterate based on usage

---

## Success Criteria

- App loads in < 3 seconds on average internet
- PDF processing completes in < 10 seconds for typical statement
- All user data accessible only to authenticated user
- Zero raw transaction data stored in Firestore
- Charts render smoothly with 12 months of data
- Responsive design works on mobile, tablet, desktop
- Theme toggle works instantly and persists
- All forms validate correctly
- Error messages are clear and actionable
- App works offline for viewing stored data (optional PWA feature)

---

## Future Enhancements (Post-MVP)

- Budget setting per category with alerts
- Recurring transaction detection and auto-categorization
- Receipt photo attachment to P2P entries
- Multi-currency support
- Bill splitting with multiple people
- Export data as PDF report
- Email summary at end of month
- Goals and savings targets
- Investment tracking
- Net worth calculator
- Progressive Web App (PWA) for offline access
- Browser extension for quick expense logging

---

## Notes for AI Vibe Coding Platform

- Prioritize privacy and security in all implementations
- Use Firestore efficiently (minimize reads/writes)
- Implement optimistic UI updates where possible
- Use React best practices (hooks, context, memoization)
- Follow Tailwind CSS conventions for styling
- Ensure all components are accessible
- Add loading states for all async operations
- Implement proper error boundaries
- Use TypeScript for type safety (optional but recommended)
- Write clean, commented code for maintainability
- Test edge cases (empty states, errors, network failures)
- Design mobile-first, enhance for desktop
- Keep bundle size small (code splitting, lazy loading)

---

## Getting Started Prompt for AI

"Build a privacy-focused expense tracking web app using React, Firebase, and Tailwind CSS. The app should allow uploading PDF bank statements, extracting transactions via a Cloud Function, categorizing them, and displaying monthly analytics. Store only aggregated monthly data in Firestore - never raw transactions. Include manual person-to-person tracking, dark mode, responsive charts, and a clean UI using shadcn/ui components. Follow the detailed requirements in this document."
