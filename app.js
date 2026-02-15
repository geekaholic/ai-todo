/**
 * Main Application Module
 * Orchestrates all components and initializes the app
 */
import { State } from './state.js';
import { Renderer } from './renderer.js';
import { EventHandlers } from './events.js';

/**
 * Application class - main entry point
 */
class TodoApp {
    constructor() {
        this._state = new State();
        this._renderer = null;
        this._eventHandlers = null;
    }

    /**
     * Initialize the application
     */
    async init() {
        this._initDependencies();
        await this._state.init();
        this._renderer.toggleTheme(this._state.theme === 'dark');
        this._renderer.renderTodos();
        this._eventHandlers.init();
    }

    /**
     * Initialize module dependencies
     */
    _initDependencies() {
        this._renderer = new Renderer(this._state);
        this._eventHandlers = new EventHandlers(this._state, this._renderer);
    }
}

// Export for potential testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TodoApp;
}

// Auto-initialize when DOM is ready (for browser usage)
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        const app = new TodoApp();
        app.init().catch(console.error);
    });
}
