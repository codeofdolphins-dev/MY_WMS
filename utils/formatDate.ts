import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import relativeTime from 'dayjs/plugin/relativeTime';
import customParseFormat from 'dayjs/plugin/customParseFormat';

// Extend dayjs with plugins
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);
dayjs.extend(customParseFormat);

/**
 * Format date to a standard format
 * @param dateString - The date string to format
 * @param format - The desired output format (default: 'MMM D, YYYY')
 * @returns Formatted date string
 */
export const formatDate = (
    dateString: string | Date,
    format: string = 'MMM D, YYYY'
): string => {
    if (!dateString) return '';
    return dayjs(dateString).format(format);
};

/**
 * Format date with time
 * @param dateString - The date string to format
 * @param format - The desired output format (default: 'MMM D, YYYY h:mm A')
 * @returns Formatted date and time string
 */
export const formatDateTime = (
    dateString: string | Date,
    format: string = 'MMM D, YYYY h:mm A'
): string => {
    if (!dateString) return '';
    return dayjs(dateString).format(format);
};

/**
 * Get relative time from now (e.g., "2 hours ago", "in 3 days")
 * @param dateString - The date string
 * @returns Relative time string
 */
export const getRelativeTime = (dateString: string | Date): string => {
    if (!dateString) return '';
    return dayjs(dateString).fromNow();
};

/**
 * Format date to ISO string
 * @param dateString - The date string
 * @returns ISO formatted date string
 */
export const toISOString = (dateString: string | Date): string => {
    if (!dateString) return '';
    return dayjs(dateString).toISOString();
};

/**
 * Format date for input fields (YYYY-MM-DD)
 * @param dateString - The date string
 * @returns Date string in YYYY-MM-DD format
 */
export const formatForInput = (dateString: string | Date): string => {
    if (!dateString) return '';
    return dayjs(dateString).format('YYYY-MM-DD');
};

/**
 * Check if date is valid
 * @param dateString - The date string to validate
 * @returns Boolean indicating if date is valid
 */
export const isValidDate = (dateString: string | Date): boolean => {
    return dayjs(dateString).isValid();
};

/**
 * Get difference between two dates
 * @param date1 - First date
 * @param date2 - Second date
 * @param unit - Unit of measurement (default: 'day')
 * @returns Difference in specified unit
 */
export const getDateDifference = (
    date1: string | Date,
    date2: string | Date,
    unit: dayjs.OpUnitType = 'day'
): number => {
    return dayjs(date1).diff(dayjs(date2), unit);
};

/**
 * Check if date is in the past
 * @param dateString - The date string
 * @returns Boolean indicating if date is in the past
 */
export const isDatePast = (dateString: string | Date): boolean => {
    return dayjs(dateString).isBefore(dayjs());
};

/**
 * Check if date is in the future
 * @param dateString - The date string
 * @returns Boolean indicating if date is in the future
 */
export const isDateFuture = (dateString: string | Date): boolean => {
    return dayjs(dateString).isAfter(dayjs());
};

/**
 * Add time to a date
 * @param dateString - The date string
 * @param amount - Amount to add
 * @param unit - Unit of time (default: 'day')
 * @returns New date string
 */
export const addToDate = (
    dateString: string | Date,
    amount: number,
    unit: dayjs.ManipulateType = 'day'
): string => {
    return dayjs(dateString).add(amount, unit).toISOString();
};

/**
 * Subtract time from a date
 * @param dateString - The date string
 * @param amount - Amount to subtract
 * @param unit - Unit of time (default: 'day')
 * @returns New date string
 */
export const subtractFromDate = (
    dateString: string | Date,
    amount: number,
    unit: dayjs.ManipulateType = 'day'
): string => {
    return dayjs(dateString).subtract(amount, unit).toISOString();
};

/**
 * Get start of day
 * @param dateString - The date string
 * @returns Date string at start of day
 */
export const getStartOfDay = (dateString: string | Date): string => {
    return dayjs(dateString).startOf('day').toISOString();
};

/**
 * Get end of day
 * @param dateString - The date string
 * @returns Date string at end of day
 */
export const getEndOfDay = (dateString: string | Date): string => {
    return dayjs(dateString).endOf('day').toISOString();
};

/**
 * Convert date to specific timezone
 * @param dateString - The date string
 * @param tz - Timezone string (default: 'Asia/Kolkata')
 * @param format - Output format (default: 'MMM D, YYYY h:mm A')
 * @returns Formatted date in specified timezone
 */
export const convertToTimezone = (
    dateString: string | Date,
    tz: string = 'Asia/Kolkata',
    format: string = 'MMM D, YYYY h:mm A'
): string => {
    if (!dateString) return '';
    return dayjs(dateString).tz(tz).format(format);
};

/**
 * Get current date and time
 * @param format - Output format (default: 'MMM D, YYYY h:mm A')
 * @returns Current date and time string
 */
export const getCurrentDateTime = (format: string = 'MMM D, YYYY h:mm A'): string => {
    return dayjs().format(format);
};

/**
 * Get current date
 * @param format - Output format (default: 'MMM D, YYYY')
 * @returns Current date string
 */
export const getCurrentDate = (format: string = 'MMM D, YYYY'): string => {
    return dayjs().format(format);
};