# Todo List Architecture Guide

## Overview

This todo list application follows a **modular architecture** with clear separation of concerns. Each component has a single responsibility and communicates through a well-defined interface.

```
┌─────────────────────────────────────────────────────────────┐
│                      todo.html (Entry Point)                 │
│  ┌────────────────────────────────────────────────────────┐  │
│  │               Styles: styles.css                       │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    app.js (Main Module)                      │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Initializes and orchestrates all components            │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   State Module  │ │  Renderer Module│ │ Event Handlers  │
│   (data layer)  │ │  (view layer)   │ │  (interaction)   │
└─────────────────┘ └─────────────────┘ └─────────────────┘
        ▲                   │                   │
        │                   ▼                   │
        │          ┌─────────────────┐         │
        │          │   DOM / HTML    │         │
        │          └─────────────────┘         │
        ▼                   │                   ▼
┌─────────────────┐         │         ┌─────────────────┐
│  Storage Module │         │         │  localStorage   │
│  (persistence)  │         │         │   (data)        │
└─────────────────┘         │         └─────────────────┘
                            ▼
                    ┌─────────────────┐
                    │   config.js     │
                    │  (constants)    │
                    └─────────────────┘
```

## Architecture Principles

### 1. Single Responsibility Principle (SRP)
Each module handles exactly one concern:
- **State**: Manages todos data and business logic
- **Renderer**: Handles all DOM manipulation and rendering
- **Events**: Handles user input and delegates to state/renderer
- **Storage**: Wraps localStorage with error handling
- **Config**: Centralized configuration constants

### 2. Separation of Concerns
- **Data Layer**: `State` and `Storage` handle data
- **View Layer**: `Renderer` handles DOM presentation
- **Controller Layer**: `Events` handles user interaction
- **Configuration**: `Config` handles app settings

### 3. Dependency Injection
Modules receive their dependencies through constructors, making them testable and reusable.

## Module Reference

### `config.js` - Configuration

**Purpose**: Centralized constants for the entire application.

**Key Constants**:
```javascript
CONFIG.STORAGE.KEY_TODOS    // 'todos'
CONFIG.STORAGE.KEY_THEME    // 'theme'
CONFIG.IDS.TTodoInput       // 'todo-input'
CONFIG.CLASSES.TodoItem.Base // 'todo-item'
CONFIG.STATUS.PENDING       // 'pending'
```

**Why**: Centralizing constants prevents typos, makes refactoring easier, and provides a single source of truth.

---

### `storage.js` - Storage Wrapper

**Purpose**: Provides a safe interface to localStorage with error handling.

**Key Methods**:
| Method | Description |
|--------|-------------|
| `isAvailable()` | Check if localStorage is accessible |
| `getItem(key)` | Get item from storage with fallback |
| `setItem(key, value)` | Set item in storage with error handling |
| `removeItem(key)` | Remove item from storage |
| `clear()` | Clear all storage items |

**Usage**:
```javascript
import { Storage } from './storage.js';

const value = Storage.getItem('myKey');
Storage.setItem('myKey', 'value');
```

**Error Handling**: If localStorage is unavailable (e.g., in private browsing), operations fail gracefully with console warnings.

---

### `state.js` - State Management

**Purpose**: Manages the application's data layer and business logic.

**Key Methods**:
| Method | Description |
|--------|-------------|
| `init()` | Load state from storage with migration support |
| `get todos` | Get all todos array |
| `addTodo(text)` | Add a new pending task |
| `toggleStatus(index)` | Cycle: pending → started → pending |
| `toggleComplete(index)` | Toggle done status |
| `deleteTodo(index)` | Remove a task |
| `deleteAllTodos()` | Clear all tasks |
| `reorderTodos(newOrder)` | Update task order |
| `save()` | Persist state to storage |
| `getCounts()` | Get counts by status |

**State Structure**:
```javascript
[
  { text: "Buy milk", status: "pending" },
  { text: "Walk dog", status: "started" },
  { text: "Read book", status: "done" }
]
```

**Migration Support**: Automatically converts old boolean `completed` format to new string `status` format on load.

**Note**: State does NOT directly manipulate the DOM - it only manages data.

---

### `renderer.js` - View Layer

**Purpose**: Handles all DOM manipulation and rendering.

**Key Methods**:
| Method | Description |
|--------|-------------|
| `renderTodos()` | Render all todo items to the list |
| `toggleTheme(isDark)` | Apply/remove dark theme |
| `showExportMenu()` | Show the export/import menu |
| `hideExportMenu()` | Hide the export menu |
| `showDragOver()` | Show drag-over visual feedback |
| `hideDragOver()` | Remove drag-over visual feedback |
| `setDraggingElement(el)` | Add dragging class to element |
| `clearDraggingElement(el)` | Remove dragging class |
| `focusInput()` | Focus the input field |
| `clearInput()` | Clear input field value |
| `getInputValue()` | Get trimmed input value |
| `scrollToTop()` | Scroll to top of list |

**Why not mix State and Renderer?**
- Separates data logic from UI logic
- Makes testing easier (test state without DOM)
- Enables rendering optimizations
- Allows swapping UI without changing data logic

---

### `events.js` - Event Handlers

**Purpose**: Handles all user interactions and coordinates state/renderer.

**Key Event Types**:
| Event | Handler | Action |
|-------|---------|--------|
| Click "Add" | `_addTodo()` | Add task, clear input |
| Click theme toggle | `_toggleTheme()` | Toggle dark/light mode |
| Click checkbox | `_toggleComplete()` | Toggle done status |
| Click task text | `_toggleStarted()` | Toggle started status |
| Click delete | `_deleteTodo()` | Remove task |
| Click "Shred All" | `_shredAll()` | Clear all tasks |
| Export click | `_exportTodos()` | Download JSON |
| File upload | `_handleImportFile()` | Import and validate JSON |
| Drag start | `_handleDragStart()` | Track dragged item |
| Drag drop | `_handleDrop()` | Reorder items |

**Drag and Drop Flow**:
```
dragstart → track index, mark element
   ↓
dragover → calculate position, move element visually
   ↓
drop → update state with new order, persist
```

---

### `app.js` - Main Entry Point

**Purpose**: Initializes and wires up all modules.

**Initialization Flow**:
```javascript
1. Create State instance
2. Create Renderer instance (passes state)
3. Create EventHandlers instance (passes state, renderer)
4. Call State.init() - loads from storage
5. Call Renderer.toggleTheme() - applies saved theme
6. Call Renderer.renderTodos() - displays tasks
7. Call EventHandlers.init() - binds event listeners
```

**Usage**:
```javascript
// In browser, auto-initializes on DOMContentLoaded
// For testing or manual init:
import { TodoApp } from './app.js';
const app = new TodoApp();
await app.init();
```

## Data Flow

### User Adds a Task
```
User types + clicks Add
        │
        ▼
events.js: _addTodo()
        │
        ├─→ Gets input value
        ├─→ Validates (non-empty)
        ├─→ state.addTodo(text)
        │       └─→ adds to array, calls save()
        │               └─→ storage.setItem()
        │
        ├─→ renderer.clearInput()
        ├─→ renderer.renderTodos()
        │       └─→ DOM update
        │
        └─→ renderer.focusInput()
```

### User Drags to Reorder
```
User drags item
        │
        ▼
events.js: _handleDragStart()
        │
        ├─→ stores draggedIndex
        ├─→ adds 'dragging' class
        │
        ▼
events.js: _handleDragOver()
        │
        ├─→ calculates drop position
        ├─→ moves DOM element
        │
        ▼
events.js: _handleDrop()
        │
        ├─→ reads new DOM order
        ├─→ updates state.todos array
        │       └─→ calls save()
        │
        └─→ renderer.renderTodos()  // Clear and redraw
```

## Adding New Features

### Example: Adding Task Filtering

1. **Add config** (`config.js`):
```javascript
FILTERS: {
    ALL: 'all',
    PENDING: 'pending',
    DONE: 'done',
}
```

2. **Add state method** (`state.js`):
```javascript
getFiltered(filter) {
    switch (filter) {
        case CONFIG.FILTERS.PENDING:
            return this._todos.filter(t => t.status === CONFIG.STATUS.PENDING);
        // ...
    }
}
```

3. **Add renderer methods** (`renderer.js`):
```javascript
renderFilteredTodos(filter) {
    // Render only matching todos
}
```

4. **Add event handler** (`events.js`):
```javascript
_handleFilterChange(e) {
    this._renderer.renderFilteredTodos(e.target.value);
}
```

5. **Add UI controls** (`todo.html` + `styles.css`)

## Testing Strategy

### Unit Testing (Conceptual)
```javascript
// test/state.test.js
import { State } from '../state.js';

describe('State', () => {
    it('adds a todo', () => {
        const state = new State();
        state.addTodo('Test task');
        expect(state.todos.length).toBe(1);
        expect(state.todos[0].status).toBe('pending');
    });
});
```

### Integration Testing
Run the app and verify:
1. Tasks persist after refresh
2. Theme preference persists
3. Drag-and-drop reordering works
4. Import/export maintains data integrity

## Browser Compatibility

- **ES Modules**: Requires modern browsers (Chrome 61+, Firefox 60+, Safari 11.1+)
- **localStorage**: Requires browser support (with fallback for private mode)
- **CSS Variables**: Requires modern browsers (IE 11 not supported)
- **Drag and Drop API**: Requires modern browsers

## Debugging Tips

### Check Storage
```javascript
// Open browser console
Storage.getAll()  // See all stored values
```

### Monitor State Changes
```javascript
// In state.js, temporarily add:
console.log('State changed:', this._todos);
```

### Check CSS Variables
```javascript
// In browser console
getComputedStyle(document.documentElement).getPropertyValue('--bg-body')
```

## File Structure

```
qwen_code_test/
├── todo.html              # Main HTML entry point
├── styles.css             # All styling (light + dark)
├── config.js              # Configuration constants
├── storage.js             # localStorage wrapper
├── state.js               # Data management
├── renderer.js            # DOM manipulation
├── events.js              # Event handling
├── app.js                 # Main module (orchestrator)
└── ARCHITECTURE.md        # This file
```

## Migration Notes

### From Old Monolithic Code
If you're familiar with the old single-file structure:

| Old | New |
|-----|-----|
| Inline CSS in `<style>` | `styles.css` |
| Global `todos` array | `State._todos` |
| `localStorage.getItem()` | `Storage.getItem()` |
| `renderTodos()` with inline HTML | `Renderer.renderTodos()` |
| `onclick="function()"` | Event listeners in `events.js` |
