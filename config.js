/**
 * Application Configuration Constants
 * Centralized configuration for easy maintenance
 */
export const CONFIG = {
    // Storage keys
    STORAGE: {
        KEY_TODOS: 'todos',
        KEY_THEME: 'theme',
    },

    // DOM Element IDs
    IDS: {
        TTodoInput: 'todo-input',
        TAddBtn: 'add-btn',
        TTodoList: 'todo-list',
        TTodoCount: 'todo-count',
        TThemeToggle: 'theme-toggle',
        TShredToggle: 'shred-toggle',
        TExportToggle: 'export-toggle',
        TExportMenu: 'export-menu',
        TExportBtn: 'export-btn',
        TUploadBtn: 'upload-btn',
        TImportYamlBtn: 'import-yaml-btn',
        TImportInput: 'import-input',
    },

    // CSS Classes
    CLASSES: {
        Theme: {
            Dark: 'dark-theme',
        },
        TodoItem: {
            Base: 'todo-item',
            Started: 'status-started',
            Done: 'status-done',
            Dragging: 'dragging',
        },
        Drag: {
            Handle: 'drag-handle',
            Over: 'drag-over',
        },
        Button: {
            Delete: 'delete-btn',
        },
        Text: {
            Todo: 'todo-text',
        },
        EmptyState: 'empty-state',
    },

    // Status values
    STATUS: {
        PENDING: 'pending',
        STARTED: 'started',
        DONE: 'done',
    },

    // File settings
    FILE: {
        DEFAULT_FILENAME: 'todos.json',
        MIME_TYPE: 'application/json;charset=utf-8',
        ACCEPT: '.json',
    },

    // UI Limits
    LIMITS: {
        MAX_TODOS_HEIGHT: '50vh',
    },
};
