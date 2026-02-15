/**
 * State Management Module
 * Handles todos data and related state operations
 */
import { CONFIG } from './config.js';
import { Storage } from './storage.js';

export class State {
    constructor() {
        this._todos = [];
        this._theme = 'light';
    }

    /**
     * Initialize state from storage
     */
    init() {
        // Load todos with migration support
        const storedTodos = Storage.getItem(CONFIG.STORAGE.KEY_TODOS);
        if (storedTodos) {
            try {
                const parsed = JSON.parse(storedTodos);
                this._todos = parsed.map(todo => this._migrateTodo(todo));
            } catch (e) {
                console.error('Failed to parse stored todos:', e);
                this._todos = [];
            }
        }

        // Load theme preference
        const storedTheme = Storage.getItem(CONFIG.STORAGE.KEY_THEME);
        if (storedTheme) {
            this._theme = storedTheme;
        } else if (this._prefersDarkMode()) {
            this._theme = 'dark';
        }
    }

    /**
     * Migrate old todo format (boolean completed) to new format (status string)
     */
    _migrateTodo(todo) {
        if (typeof todo.completed === 'boolean') {
            return {
                text: todo.text,
                status: todo.completed ? CONFIG.STATUS.DONE : CONFIG.STATUS.PENDING,
            };
        }
        return todo;
    }

    /**
     * Check if user prefers dark mode
     */
    _prefersDarkMode() {
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    /**
     * Get all todos
     */
    get todos() {
        return this._todos;
    }

    /**
     * Set all todos
     */
    set todos(value) {
        this._todos = value;
        this.save();
    }

    /**
     * Add a new todo
     */
    addTodo(text) {
        this._todos.unshift({ text, status: CONFIG.STATUS.PENDING });
        this.save();
    }

    /**
     * Toggle todo status from pending -> started -> done
     */
    toggleStatus(index) {
        const todo = this._todos[index];
        if (!todo) return;

        if (todo.status === CONFIG.STATUS.PENDING) {
            todo.status = CONFIG.STATUS.STARTED;
        } else if (todo.status === CONFIG.STATUS.STARTED) {
            todo.status = CONFIG.STATUS.PENDING;
        } else {
            todo.status = CONFIG.STATUS.DONE;
        }
        this.save();
    }

    /**
     * Toggle todo completion (checked state)
     */
    toggleComplete(index) {
        const todo = this._todos[index];
        if (!todo) return;

        if (todo.status === CONFIG.STATUS.PENDING || todo.status === CONFIG.STATUS.STARTED) {
            todo.status = CONFIG.STATUS.DONE;
        } else if (todo.status === CONFIG.STATUS.DONE) {
            todo.status = CONFIG.STATUS.PENDING;
        }
        this.save();
    }

    /**
     * Delete a specific todo
     */
    deleteTodo(index) {
        this._todos.splice(index, 1);
        this.save();
    }

    /**
     * Delete all todos
     */
    deleteAllTodos() {
        this._todos = [];
        this.save();
    }

    /**
     * Reorder todos based on new array order
     */
    reorderTodos(newOrder) {
        this._todos = newOrder;
        this.save();
    }

    /**
     * Save state to storage
     */
    save() {
        Storage.setItem(CONFIG.STORAGE.KEY_TODOS, JSON.stringify(this._todos));
    }

    /**
     * Get theme
     */
    get theme() {
        return this._theme;
    }

    /**
     * Set theme
     */
    set theme(value) {
        this._theme = value;
        Storage.setItem(CONFIG.STORAGE.KEY_THEME, value);
    }

    /**
     * Count todos by status
     */
    getCounts() {
        return {
            pending: this._todos.filter(t => t.status === CONFIG.STATUS.PENDING).length,
            started: this._todos.filter(t => t.status === CONFIG.STATUS.STARTED).length,
            done: this._todos.filter(t => t.status === CONFIG.STATUS.DONE).length,
            total: this._todos.length,
        };
    }
}
