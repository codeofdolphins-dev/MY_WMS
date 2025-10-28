// utils/colorHelper.ts or lib/colorHelper.ts

/**
 * Returns Tailwind CSS classes for text and background colors based on the input string
 * @param value - The string value to get colors for (e.g., 'submitted', 'high', 'approved')
 * @returns Tailwind CSS classes for text and background colors
 */
export const setColor = (value: string): string => {
    switch (value.toLowerCase()) {
        // Status colors
        case 'submitted':
            return 'text-blue-600 bg-blue-50';
        case 'approved':
            return 'text-green-600 bg-green-50';
        case 'rejected':
            return 'text-red-600 bg-red-50';
        case 'pending':
            return 'text-yellow-600 bg-yellow-50';
        
        // Priority colors
        case 'high':
            return 'text-red-600 bg-red-50';
        case 'medium':
            return 'text-orange-600 bg-orange-50';
        case 'low':
            return 'text-green-600 bg-green-50';
        
        // Default
        default:
            return 'text-gray-600 bg-gray-50';
    }
};