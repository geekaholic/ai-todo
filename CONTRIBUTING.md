# Contributing to Todo List

Thank you for your interest in contributing! This document provides guidelines for contributing to the Todo List application.

## Quick Start

1. Fork the repository
2. Create a branch (`git checkout -b feature/your-feature`)
3. Make your changes
4. Run tests (if any) and verify manually
5. Submit a pull request

## Development Setup

### Prerequisites
- Any modern web browser (for testing)
- Local HTTP server (for ES module loading)

### Running Locally

Because the app uses ES modules, you need to serve it via HTTP (not file://):

```bash
# Using Python
python3 -m http.server 8080

# Using Node.js
npx http-server -p 8080

# Using PHP
php -S localhost:8080
```

Then open: `http://localhost:8080/todo.html`

## Code Style

### JavaScript Style Guide
- **Indentation**: 4 spaces
- **Quotes**: Single quotes for strings
- **Semicolons**: Required (consistent with existing code)
- **Naming**: 
  - Classes: `PascalCase` (e.g., `State`, `Renderer`)
  - Functions/Variables: `camelCase` (e.g., `addTodo`, `todoList`)
  - Constants: `UPPER_SNAKE_CASE` (e.g., `KEY_TODOS`)
- **Imports**: Use ES module syntax with relative paths

### CSS Style Guide
- **Selector Format**: Use existing class names (no BEM needed currently)
- **Properties**: Sort logically (positioning, box-model, typography, colors)
- **Comments**: Add comments for complex styling sections

## Project Structure Guidelines

### When to Add a New Module

Add a new module if:
- It handles a distinct concern (e.g., `analytics.js`, `search.js`)
- It has multiple methods/functions that can be grouped
- It needs to be testable in isolation

Don't add a new module if:
- It's a single utility function
- It directly manipulates DOM already handled by `Renderer`
- It's just helper functions for one existing module

### Module Naming Conventions
| Module | Purpose |
|--------|---------|
| `config.js` | Configuration constants only |
| `storage.js` | Data persistence wrapper |
| `state.js` | Business logic and data management |
| `renderer.js` | DOM rendering and manipulation |
| `events.js` | User interaction handling |
| `app.js` | Main orchestration (one per app) |

## Adding Features

### 1. Define the Feature

Before coding, answer:
- What user problem does this solve?
- Where does it fit in the architecture?
- Does it need new storage fields?

### 2. Update Configuration

If your feature needs:
- **New storage key**: Add to `CONFIG.STORAGE`
- **New DOM IDs**: Add to `CONFIG.IDS`
- **New CSS classes**: Add to `CONFIG.CLASSES`
- **New status values**: Add to `CONFIG.STATUS`

### 3. Update State (if data changes)

In `state.js`:
```javascript
// Add to init() migration if needed
_migrateTodo(todo) {
    // Handle old format conversion
}

// Add new methods
addYourFeature(todo) {
    // Your logic
}

// Update save() if needed
```

### 4. Update Renderer (if UI changes)

In `renderer.js`:
```javascript
// Add new DOM methods
renderYourFeature() {
    // Create/update DOM elements
}

// Update existing render methods
renderTodos() {
    // Your changes
}
```

### 5. Update Events (if user interaction)

In `events.js`:
```javascript
// Add handler
_handleYourFeature() {
    // Delegate to state/renderer
}

// Add to init() event listeners
els.someButton.addEventListener('click', this._boundHandlers.handleYourFeature);
```

### 6. Update UI

In `todo.html` and `styles.css`:
```html
<!-- Add HTML elements -->
<div class="new-feature">
    <button id="new-feature-btn">Feature</button>
</div>
```

```css
/* Add styles */
.new-feature {
    /* Your styles */
}
```

## Testing

### Manual Testing Checklist

For any change, verify:
- [ ] Task creation works
- [ ] Task editing works (if applicable)
- [ ] Task deletion works
- [ ] Dark mode persists
- [ ] Tasks persist after refresh
- [ ] Export/Import works
- [ ] Drag-and-drop works (if applicable)
- [ ] No console errors

### Console Logging

Use appropriate log levels for debugging:
```javascript
console.log('Debug info');      // General debugging
console.warn('Potential issue'); // Warnings
console.error('Error');         // Errors (caught or uncaught)
```

Remove debug logs before committing unless they serve a documentation purpose.

## Pull Request Guidelines

### PR Title Format
```
type(scope): brief description

type: feat | fix | docs | style | refactor | test | perf | chore
scope: architecture | state | renderer | events | etc.
```

**Examples**:
- `feat(search): add task filtering`
- `fix(events): prevent duplicate drag events`
- `refactor(state): extract migration logic`

### PR Description Template
```markdown
## Description
Brief description of changes

## Related Issue
Fixes #123 (if applicable)

## Changes
- Change 1
- Change 2

## Testing
Manual test steps performed

## Screenshots (if UI change)
```

## Common Patterns

### Pattern: Adding New Todo Status

1. **Add status to config**:
```javascript
STATUS: {
    PENDING: 'pending',
    STARTED: 'started',
    DONE: 'done',
    ARCHIVED: 'archived',  // ← Add here
}
```

2. **Update state methods**:
```javascript
toggleStatus(index) {
    const todo = this._todos[index];
    if (todo.status === CONFIG.STATUS.PENDING) {
        todo.status = CONFIG.STATUS.STARTED;
    } else if (todo.status === CONFIG.STATUS.STARTED) {
        todo.status = CONFIG.STATUS.DONE;
    } else if (todo.status === CONFIG.STATUS.DONE) {
        todo.status = CONFIG.STATUS.ARCHIVED;  // ← Add here
    }
}
```

3. **Update renderer**:
```javascript
_getStatusClass(status) {
    switch (status) {
        case CONFIG.STATUS.STARTED: return CONFIG.CLASSES.TodoItem.Started;
        case CONFIG.STATUS.DONE: return CONFIG.CLASSES.TodoItem.Done;
        case CONFIG.STATUS.ARCHIVED: return CONFIG.CLASSES.TodoItem.Archived;  // ← Add here
        default: return '';
    }
}
```

### Pattern: Adding New Storage Key

1. **Add to config**:
```javascript
STORAGE: {
    KEY_TODOS: 'todos',
    KEY_THEME: 'theme',
    KEY_YOUR_FEATURE: 'yourFeature',  // ← Add here
}
```

2. **Use in state/storage**:
```javascript
Storage.getItem(CONFIG.STORAGE.KEY_YOUR_FEATURE);
Storage.setItem(CONFIG.STORAGE.KEY_YOUR_FEATURE, value);
```

## Troubleshooting

### "Failed to load module script"
- Ensure you're serving via HTTP, not file://
- Check script order in `todo.html` (dependencies first)
- Verify all imports use `.js` extensions

### State not persisting
- Check browser console for localStorage errors
- Verify storage key matches between read/write
- Check if in private browsing mode

### UI not updating
- Ensure `renderer.renderTodos()` is called after state changes
- Check for console errors preventing JS execution
- Verify CSS classes are being applied correctly

## Questions?

If you're unsure about any aspect of contributing:
1. Check existing code patterns
2. Review `ARCHITECTURE.md` for architecture questions
3. Open an issue for discussion before investing time
