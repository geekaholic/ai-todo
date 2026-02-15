/**
 * Renderer Module
 * Handles all DOM manipulation and rendering
 */
import { CONFIG } from './config.js';

export class Renderer {
    constructor(state) {
        this._state = state;
        this._elements = this._bindElements();
    }

    /**
     * Bind DOM elements to properties for easier access
     */
    _bindElements() {
        const ids = CONFIG.IDS;
        return {
            todoInput: document.getElementById(ids.TTodoInput),
            addBtn: document.getElementById(ids.TAddBtn),
            todoList: document.getElementById(ids.TTodoList),
            todoCount: document.getElementById(ids.TTodoCount),
            themeToggle: document.getElementById(ids.TThemeToggle),
            shredToggle: document.getElementById(ids.TShredToggle),
            exportToggle: document.getElementById(ids.TExportToggle),
            exportMenu: document.getElementById(ids.TExportMenu),
            exportBtn: document.getElementById(ids.TExportBtn),
            uploadBtn: document.getElementById(ids.TUploadBtn),
            importYamlBtn: document.getElementById(ids.TImportYamlBtn),
            importInput: document.getElementById(ids.TImportInput),
        };
    }

    /**
     * Render all todos
     */
    renderTodos() {
        this._elements.todoList.innerHTML = '';

        if (this._state.todos.length === 0) {
            this._elements.todoList.innerHTML = `
                <div class="${CONFIG.CLASSES.EmptyState}">
                    <p>No tasks yet. Add one above!</p>
                </div>
            `;
            this._updateTodoCount();
            return;
        }

        const fragment = document.createDocumentFragment();
        this._state.todos.forEach((todo, index) => {
            const li = this._createTodoElement(todo, index);
            fragment.appendChild(li);
        });
        this._elements.todoList.appendChild(fragment);

        this._updateTodoCount();
    }

    /**
     * Create a todo list item element
     */
    _createTodoElement(todo, index) {
        const li = document.createElement('li');
        li.className = `${CONFIG.CLASSES.TodoItem.Base} ${this._getStatusClass(todo.status)}`;
        li.setAttribute('draggable', 'true');
        li.dataset.index = index;

        li.innerHTML = `
            <span class="${CONFIG.CLASSES.Drag.Handle}" title="Drag to reorder">⋮⋮</span>
            <input type="checkbox" ${todo.status === CONFIG.STATUS.DONE ? 'checked' : ''}>
            <span class="${CONFIG.CLASSES.Text.Todo}">${this._escapeHtml(todo.text)}</span>
            <button class="${CONFIG.CLASSES.Button.Delete}" title="Delete task">&times;</button>
        `;

        return li;
    }

    /**
     * Get CSS class for todo status
     */
    _getStatusClass(status) {
        switch (status) {
            case CONFIG.STATUS.STARTED:
                return CONFIG.CLASSES.TodoItem.Started;
            case CONFIG.STATUS.DONE:
                return CONFIG.CLASSES.TodoItem.Done;
            default:
                return '';
        }
    }

    /**
     * Update todo count display
     */
    _updateTodoCount() {
        const counts = this._state.getCounts();
        const { pending, started } = counts;

        if (started > 0) {
            this._elements.todoCount.textContent = `${pending} pending, ${started} started`;
        } else {
            const plural = pending !== 1 ? 's' : '';
            this._elements.todoCount.textContent = `${pending} task${plural} pending`;
        }
    }

    /**
     * Escape HTML to prevent XSS
     */
    _escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Toggle dark theme on body
     */
    toggleTheme(isDark) {
        if (isDark) {
            document.body.classList.add(CONFIG.CLASSES.Theme.Dark);
        } else {
            document.body.classList.remove(CONFIG.CLASSES.Theme.Dark);
        }
        this._updateThemeIcon(isDark);
    }

    /**
     * Update theme toggle icon
     */
    _updateThemeIcon(isDark) {
        this._elements.themeToggle.textContent = isDark ? '☀️' : '🌙';
    }

    /**
     * Show export menu
     */
    showExportMenu() {
        this._elements.exportMenu.classList.add('show');
    }

    /**
     * Hide export menu
     */
    hideExportMenu() {
        this._elements.exportMenu.classList.remove('show');
    }

    /**
     * Show drag-over state on todo list
     */
    showDragOver() {
        this._elements.todoList.classList.add(CONFIG.CLASSES.Drag.Over);
    }

    /**
     * Hide drag-over state on todo list
     */
    hideDragOver() {
        this._elements.todoList.classList.remove(CONFIG.CLASSES.Drag.Over);
    }

    /**
     * Mark element as dragging
     */
    setDraggingElement(element) {
        element.classList.add(CONFIG.CLASSES.TodoItem.Dragging);
    }

    /**
     * Remove dragging state from element
     */
    clearDraggingElement(element) {
        element.classList.remove(CONFIG.CLASSES.TodoItem.Dragging);
    }

    /**
     * Scroll input into view
     */
    focusInput() {
        this._elements.todoInput.focus();
    }

    /**
     * Clear input field
     */
    clearInput() {
        this._elements.todoInput.value = '';
    }

    /**
     * Get current input value
     */
    getInputValue() {
        return this._elements.todoInput.value.trim();
    }

    /**
     * Scroll to top of todo list
     */
    scrollToTop() {
        this._elements.todoList.scrollTop = 0;
    }
}
