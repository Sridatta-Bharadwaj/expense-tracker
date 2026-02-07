import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for combining class names with Tailwind merge
 */
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

/**
 * Format amount in Indian number format
 * @param {number} amount - The amount to format
 * @param {boolean} showSymbol - Whether to show ₹ symbol
 * @returns {string} Formatted amount
 */
export function formatCurrency(amount, showSymbol = true) {
    const formatter = new Intl.NumberFormat('en-IN', {
        style: showSymbol ? 'currency' : 'decimal',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
    return formatter.format(amount);
}

/**
 * Format amount in international number format
 * @param {number} amount - The amount to format
 * @returns {string} Formatted amount
 */
export function formatCurrencyInternational(amount) {
    const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
    return formatter.format(amount);
}

/**
 * Format percentage with sign
 * @param {number} value - The percentage value
 * @returns {string} Formatted percentage
 */
export function formatPercentage(value) {
    const formatted = Math.abs(value).toFixed(1);
    const sign = value >= 0 ? '+' : '-';
    return `${sign}${formatted}%`;
}

/**
 * Calculate percentage change between two values
 * @param {number} current - Current value
 * @param {number} previous - Previous value
 * @returns {number} Percentage change
 */
export function calculatePercentageChange(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
}

/**
 * Generate a unique ID
 * @returns {string} Unique ID
 */
export function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Format date for display
 * @param {Date|string} date - Date to format
 * @param {string} format - Format type ('short', 'long', 'iso')
 * @returns {string} Formatted date
 */
export function formatDate(date, format = 'short') {
    const d = new Date(date);

    switch (format) {
        case 'long':
            return d.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            });
        case 'iso':
            return d.toISOString().split('T')[0];
        case 'short':
        default:
            return d.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
            });
    }
}

/**
 * Get month-year string for Firestore document ID
 * @param {Date} date - Date object
 * @returns {string} Month-year string (e.g., '2026-01')
 */
export function getMonthYear(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
}

/**
 * Parse month-year string to Date
 * @param {string} monthYear - Month-year string (e.g., '2026-01')
 * @returns {Date} Date object for the first day of the month
 */
export function parseMonthYear(monthYear) {
    const [year, month] = monthYear.split('-').map(Number);
    return new Date(year, month - 1, 1);
}

/**
 * Get display name for month-year
 * @param {string} monthYear - Month-year string (e.g., '2026-01')
 * @returns {string} Display name (e.g., 'January 2026')
 */
export function getMonthYearDisplay(monthYear) {
    const date = parseMonthYear(monthYear);
    return date.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
    });
}

/**
 * Get short display name for month-year
 * @param {string} monthYear - Month-year string (e.g., '2026-01')
 * @returns {string} Short display name (e.g., 'Jan 26')
 */
export function getMonthYearShort(monthYear) {
    const date = parseMonthYear(monthYear);
    return date.toLocaleDateString('en-IN', {
        month: 'short',
        year: '2-digit',
    });
}

/**
 * Get previous month
 * @param {string} monthYear - Current month-year string
 * @returns {string} Previous month-year string
 */
export function getPreviousMonth(monthYear) {
    const date = parseMonthYear(monthYear);
    date.setMonth(date.getMonth() - 1);
    return getMonthYear(date);
}

/**
 * Get next month
 * @param {string} monthYear - Current month-year string
 * @returns {string} Next month-year string
 */
export function getNextMonth(monthYear) {
    const date = parseMonthYear(monthYear);
    date.setMonth(date.getMonth() + 1);
    return getMonthYear(date);
}

/**
 * Get array of last N months
 * @param {number} count - Number of months
 * @returns {string[]} Array of month-year strings
 */
export function getLastNMonths(count = 6) {
    const months = [];
    const current = new Date();

    for (let i = 0; i < count; i++) {
        const date = new Date(current.getFullYear(), current.getMonth() - i, 1);
        months.push(getMonthYear(date));
    }

    return months.reverse();
}

/**
 * Download data as file
 * @param {object|string} data - Data to download
 * @param {string} filename - Filename
 * @param {string} type - MIME type
 */
export function downloadFile(data, filename, type = 'application/json') {
    const content = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Convert data to CSV format
 * @param {object[]} data - Array of objects
 * @param {string[]} headers - Column headers
 * @returns {string} CSV string
 */
export function convertToCSV(data, headers) {
    const rows = data.map(row =>
        headers.map(header => {
            const value = row[header];
            if (typeof value === 'string' && value.includes(',')) {
                return `"${value}"`;
            }
            return value ?? '';
        }).join(',')
    );

    return [headers.join(','), ...rows].join('\n');
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
export function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Validate file for upload
 * @param {File} file - File to validate
 * @param {object} options - Validation options
 * @returns {object} Validation result { valid: boolean, error?: string }
 */
export function validateFile(file, options = {}) {
    const {
        maxSize = 10 * 1024 * 1024, // 10MB
        allowedTypes = ['application/pdf'],
    } = options;

    if (!allowedTypes.includes(file.type)) {
        return { valid: false, error: 'Only PDF files are allowed' };
    }

    if (file.size > maxSize) {
        return { valid: false, error: `File size must be less than ${maxSize / 1024 / 1024}MB` };
    }

    return { valid: true };
}
