/**
 * Event Handlers Module
 * Handles all DOM events and delegates to state/renderer
 */
import { CONFIG } from './config.js';

export class EventHandlers {
    constructor(state, renderer) {
        this._state = state;
        this._renderer = renderer;
        this._draggedIndex = null;
        this._boundHandlers = {};

        this._bindHandlers();
    }

    /**
     * Bind all event handlers
     */
    _bindHandlers() {
        this._boundHandlers = {
            addTodo: () => this._addTodo(),
            toggleTheme: () => this._toggleTheme(),
            toggleComplete: (index) => this._toggleComplete(index),
            toggleStarted: (index) => this._toggleStarted(index),
            deleteTodo: (index) => this._deleteTodo(index),
            shredAll: () => this._shredAll(),
            export: () => this._exportTodos(),
            showExportMenu: () => this._showExportMenu(),
            importClick: () => this._openImportDialog(),
            importFile: (e) => this._handleImportFile(e),
            closeExportMenu: (e) => this._closeExportMenu(e),
            handleDragStart: (e) => this._handleDragStart(e),
            handleDragEnd: (e) => this._handleDragEnd(e),
            handleDragOver: (e) => this._handleDragOver(e),
            handleDrop: (e) => this._handleDrop(e),
        };
    }

    /**
     * Initialize all event listeners
     */
    init() {
        const els = this._renderer._elements;

        // Add todo
        els.addBtn.addEventListener('click', this._boundHandlers.addTodo);
        els.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this._boundHandlers.addTodo();
        });

        // Theme
        els.themeToggle.addEventListener('click', this._boundHandlers.toggleTheme);

        // Shred all
        els.shredToggle.addEventListener('click', this._boundHandlers.shredAll);

        // Export/Import
        els.exportToggle.addEventListener('click', (e) => {
            e.stopPropagation();  // Prevent document click from closing immediately
            if (this._renderer._elements.exportMenu.classList.contains('show')) {
                this._boundHandlers.closeExportMenu(e);
            } else {
                this._boundHandlers.showExportMenu();
            }
        });
        els.exportBtn.addEventListener('click', () => {
            this._boundHandlers.export();
            this._boundHandlers.closeExportMenu({ target: els.exportToggle });
        });
        els.uploadBtn.addEventListener('click', this._boundHandlers.importClick);
        els.importYamlBtn.addEventListener('click', this._boundHandlers.importClick);
        els.importInput.addEventListener('change', this._boundHandlers.importFile);

        // Close export menu when clicking outside
        document.addEventListener('click', (e) => {
            this._boundHandlers.closeExportMenu(e);
        });

        // Drag and Drop
        els.todoList.addEventListener('dragstart', this._boundHandlers.handleDragStart);
        els.todoList.addEventListener('dragend', this._boundHandlers.handleDragEnd);
        els.todoList.addEventListener('dragover', this._boundHandlers.handleDragOver);
        els.todoList.addEventListener('drop', this._boundHandlers.handleDrop);

        // Todo item event delegation (checkbox, delete, task text)
        els.todoList.addEventListener('click', (e) => this._handleTodoItemClick(e));
        els.todoList.addEventListener('change', (e) => this._handleTodoItemChange(e));
    }

    /**
     * Add a new todo
     */
    _addTodo() {
        const text = this._renderer.getInputValue();
        if (text === '') return;

        this._state.addTodo(text);
        this._renderer.clearInput();
        this._renderer.renderTodos();
        this._renderer.focusInput();
    }

    /**
     * Toggle theme
     */
    _toggleTheme() {
        this._state.theme = this._state.theme === 'dark' ? 'light' : 'dark';
        const isDark = this._state.theme === 'dark';
        this._renderer.toggleTheme(isDark);
    }

    /**
     * Toggle complete status
     */
    _toggleComplete(index) {
        this._state.toggleComplete(index);
        this._renderer.renderTodos();
    }

    /**
     * Toggle started status
     */
    _toggleStarted(index) {
        this._state.toggleStatus(index);
        this._renderer.renderTodos();
    }

    /**
     * Handle todo item click events (delete button, task text)
     * Uses event delegation
     */
    _handleTodoItemClick(e) {
        const todoItem = e.target.closest('.todo-item');
        if (!todoItem) return;

        const index = parseInt(todoItem.dataset.index);

        // Check if delete button was clicked
        if (e.target.closest('.delete-btn')) {
            this._deleteTodo(index);
            return;
        }

        // Check if task text was clicked
        if (e.target.closest('.todo-text')) {
            this._toggleStarted(index);
            return;
        }
    }

    /**
     * Handle todo item change events (checkbox)
     * Uses event delegation
     */
    _handleTodoItemChange(e) {
        const todoItem = e.target.closest('.todo-item');
        if (!todoItem) return;

        const index = parseInt(todoItem.dataset.index);

        // Check if checkbox was changed
        if (e.target.type === 'checkbox') {
            this._toggleComplete(index);
        }
    }

    /**
     * Delete a specific todo
     */
    _deleteTodo(index) {
        this._state.deleteTodo(index);
        this._renderer.renderTodos();
    }

    /**
     * Delete all todos
     */
    _shredAll() {
        if (confirm('Are you sure you want to delete all tasks? This cannot be undone.')) {
            this._state.deleteAllTodos();
            this._renderer.renderTodos();
        }
    }

    /**
     * Export todos as JSON
     */
    _exportTodos() {
        const json = JSON.stringify(this._state.todos, null, 2);
        this._downloadFile(
            CONFIG.FILE.DEFAULT_FILENAME,
            json,
            CONFIG.FILE.MIME_TYPE
        );
    }

    /**
     * Show export/import menu
     */
    _showExportMenu() {
        this._renderer.showExportMenu();
    }

    /**
     * Open file input for import
     */
    _openImportDialog() {
        this._renderer._elements.importInput.click();
    }

    /**
     * Handle file import
     */
    _handleImportFile(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target.result;
                const parsedTodos = JSON.parse(content);
                this._validateAndImport(parsedTodos);
            } catch (err) {
                alert('Error: Invalid JSON file');
            }
        };
        reader.readAsText(file);
        event.target.value = ''; // Reset input
    }

    /**
     * Validate and import todos
     */
    _validateAndImport(parsedTodos) {
        if (!Array.isArray(parsedTodos)) {
            alert('Error: File must contain an array of todos');
            return;
        }

        // Validate each todo
        for (let i = 0; i < parsedTodos.length; i++) {
            const todo = parsedTodos[i];
            if (typeof todo.text !== 'string' || typeof todo.status !== 'string') {
                alert(`Error: Todo at index ${i} is missing required fields (text and status)`);
                return;
            }
            if (!Object.values(CONFIG.STATUS).includes(todo.status)) {
                alert(`Error: Todo at index ${i} has invalid status`);
                return;
            }
        }

        if (parsedTodos.length > 0) {
            if (confirm(`Import ${parsedTodos.length} tasks? This will replace your current list.`)) {
                this._state.todos = parsedTodos;
                this._renderer.renderTodos();
            }
        } else {
            alert('No valid todos found in the file.');
        }
    }

    /**
     * Close export menu
     */
    _closeExportMenu(e) {
        const { exportMenu, exportToggle } = this._renderer._elements;
        if (!exportMenu.contains(e.target) && e.target !== exportToggle) {
            this._renderer.hideExportMenu();
        }
    }

    /**
     * Download file helper
     */
    _downloadFile(filename, content, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * Handle drag start
     */
    _handleDragStart(e) {
        const item = e.target.closest('.todo-item');
        if (!item) return;

        this._draggedIndex = parseInt(item.dataset.index);
        this._renderer.setDraggingElement(item);
        e.dataTransfer.effectAllowed = 'move';
    }

    /**
     * Handle drag end
     */
    _handleDragEnd(e) {
        const item = e.target.closest('.todo-item');
        if (item) {
            this._renderer.clearDraggingElement(item);
        }
        this._renderer.hideDragOver();
        this._draggedIndex = null;
    }

    /**
     * Handle drag over (for reordering)
     */
    _handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        this._renderer.showDragOver();

        const afterElement = this._getDragAfterElement(this._renderer._elements.todoList, e.clientY);
        const draggable = document.querySelector('.dragging');
        if (afterElement == null) {
            this._renderer._elements.todoList.appendChild(draggable);
        } else {
            this._renderer._elements.todoList.insertBefore(draggable, afterElement);
        }
    }

    /**
     * Handle drop (reorder completion)
     */
    _handleDrop(e) {
        e.preventDefault();
        this._renderer.hideDragOver();

        // Get all todo items in their new order
        const todoItems = Array.from(this._renderer._elements.todoList.querySelectorAll('.todo-item'));
        
        // Rebuild the todos array based on the new DOM order
        const newOrder = todoItems.map(item => {
            const index = parseInt(item.dataset.index);
            return this._state.todos[index];
        });

        // Update state with new order
        this._state.todos = newOrder;
        this._state.save();
        
        // Re-render to update all indices
        this._renderer.renderTodos();
    }

    /**
     * Find position for drag target
     */
    _getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.todo-item:not(.dragging)')];

        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            }
            return closest;
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
}
