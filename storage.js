/**
 * Storage Module
 * Wrapper around localStorage with error handling and fallback
 */
export class Storage {
    /**
     * Check if localStorage is available
     */
    static isAvailable() {
        try {
            const testKey = '__storage_test__';
            window.localStorage.setItem(testKey, 'value');
            window.localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Get item from localStorage
     */
    static getItem(key) {
        if (!this.isAvailable()) {
            console.warn('localStorage is not available');
            return null;
        }
        try {
            return window.localStorage.getItem(key);
        } catch (e) {
            console.error('Failed to read from localStorage:', e);
            return null;
        }
    }

    /**
     * Set item in localStorage
     */
    static setItem(key, value) {
        if (!this.isAvailable()) {
            console.warn('localStorage is not available, data will not persist');
            return;
        }
        try {
            window.localStorage.setItem(key, value);
        } catch (e) {
            console.error('Failed to write to localStorage:', e);
        }
    }

    /**
     * Remove item from localStorage
     */
    static removeItem(key) {
        if (!this.isAvailable()) {
            return;
        }
        try {
            window.localStorage.removeItem(key);
        } catch (e) {
            console.error('Failed to remove from localStorage:', e);
        }
    }

    /**
     * Clear all items from localStorage
     */
    static clear() {
        if (!this.isAvailable()) {
            return;
        }
        try {
            window.localStorage.clear();
        } catch (e) {
            console.error('Failed to clear localStorage:', e);
        }
    }

    /**
     * Get all items from localStorage
     */
    static getAll() {
        if (!this.isAvailable()) {
            return {};
        }
        try {
            const items = {};
            for (let i = 0; i < window.localStorage.length; i++) {
                const key = window.localStorage.key(i);
                if (key !== null) {
                    items[key] = window.localStorage.getItem(key);
                }
            }
            return items;
        } catch (e) {
            console.error('Failed to read localStorage:', e);
            return {};
        }
    }
}
