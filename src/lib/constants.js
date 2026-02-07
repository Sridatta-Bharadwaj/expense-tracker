// Default categories with colors and icons
export const DEFAULT_CATEGORIES = [
    { id: 'income', name: 'Income', icon: '💰', color: '#8B9D83', isDefault: true },
    { id: 'food', name: 'Food & Dining', icon: '🍔', color: '#A8B89D', isDefault: true },
    { id: 'transport', name: 'Transport', icon: '🚗', color: '#5D9C9F', isDefault: true },
    { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#D4A574', isDefault: true },
    { id: 'utilities', name: 'Utilities', icon: '🏠', color: '#8FA8A3', isDefault: true },
    { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#B8A89A', isDefault: true },
    { id: 'healthcare', name: 'Healthcare', icon: '🏥', color: '#9FA8B8', isDefault: true },
    { id: 'education', name: 'Education', icon: '📚', color: '#A89FB8', isDefault: true },
    { id: 'travel', name: 'Travel', icon: '✈️', color: '#5D7C9F', isDefault: true },
    { id: 'loans', name: 'EMI/Loans', icon: '💳', color: '#9F5D5D', isDefault: true },
    { id: 'gifts', name: 'Gifts & Donations', icon: '🎁', color: '#9D8B83', isDefault: true },
    { id: 'subscriptions', name: 'Subscriptions', icon: '📱', color: '#83899D', isDefault: true },
    { id: 'maintenance', name: 'Maintenance & Repairs', icon: '🔧', color: '#9D9583', isDefault: true },
    { id: 'others', name: 'Others', icon: '💼', color: '#A3A8A3', isDefault: true },
];

// Supported banks for PDF parsing
export const SUPPORTED_BANKS = [
    { id: 'hdfc', name: 'HDFC Bank', logo: '🏦' },
    { id: 'icici', name: 'ICICI Bank', logo: '🏦' },
    { id: 'sbi', name: 'State Bank of India', logo: '🏦' },
    { id: 'axis', name: 'Axis Bank', logo: '🏦' },
    { id: 'kotak', name: 'Kotak Mahindra Bank', logo: '🏦' },
];

// Color presets for category customization
export const COLOR_PRESETS = [
    '#8B9D83', // Sage
    '#5D9C9F', // Slate Blue
    '#D4A574', // Sand
    '#A8B89D', // Light Sage
    '#8FA8A3', // Teal
    '#B8A89A', // Warm Gray
    '#9FA8B8', // Cool Blue
    '#A89FB8', // Lavender
    '#5D7C9F', // Deep Blue
    '#9F5D5D', // Dusty Rose
    '#9D8B83', // Taupe
    '#83899D', // Steel
    '#9D9583', // Olive
    '#A3A8A3', // Neutral
    '#7D9F7D', // Forest
    '#9F7D9F', // Mauve
];

// Emoji options for categories
export const EMOJI_OPTIONS = [
    '💰', '🍔', '🚗', '🛍️', '🏠', '🎬', '🏥', '📚', '✈️', '💳',
    '🎁', '📱', '🔧', '💼', '🍕', '☕', '🚌', '👕', '💡', '🎮',
    '💊', '📖', '🏨', '🏦', '🎄', '🔔', '🛠️', '📊', '🍜', '🧃',
    '🚕', '👜', '📺', '🎵', '🩺', '🎓', '🏖️', '💵', '🎀', '📲',
];

// Date format options
export const DATE_FORMATS = [
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (Indian)' },
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (US)' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (ISO)' },
];

// Number format options
export const NUMBER_FORMATS = [
    { value: 'indian', label: 'Indian (1,23,456.78)' },
    { value: 'international', label: 'International (123,456.78)' },
];

// Currency position options
export const CURRENCY_POSITIONS = [
    { value: 'before', label: 'Before (₹100)' },
    { value: 'after', label: 'After (100₹)' },
];

// Default user preferences
export const DEFAULT_PREFERENCES = {
    theme: 'light',
    dateFormat: 'DD/MM/YYYY',
    currencyPosition: 'before',
    defaultView: 'current',
    numberFormat: 'indian',
};

// Inactivity timeout in milliseconds (30 minutes)
export const INACTIVITY_TIMEOUT = 30 * 60 * 1000;

// Toast notification duration in milliseconds
export const TOAST_DURATION = 3000;

// File upload constraints
export const FILE_UPLOAD = {
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['application/pdf'],
};

// API endpoints
export const API_ENDPOINTS = {
    processPDF: '/processPDF',
};

// Navigation items
export const NAV_ITEMS = [
    { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
    { path: '/upload', label: 'Upload', icon: 'Upload' },
    { path: '/analytics', label: 'Analytics', icon: 'BarChart3' },
    { path: '/p2p', label: 'P2P', icon: 'Users' },
    { path: '/data', label: 'Data', icon: 'Database' },
    { path: '/categories', label: 'Categories', icon: 'Tags' },
    { path: '/settings', label: 'Settings', icon: 'Settings' },
];
