# Todo List

A modern, feature-rich todo list application with dark mode support, drag-and-drop reordering, and data persistence.

## Features

- ✅ **Three-state task management**: Pending, Started, and Done
- 🎨 **Dark mode support**: Toggle between light and dark themes
- 📦 **Local storage persistence**: Your tasks are saved automatically
- 🔄 **Drag and drop**: Reorder tasks by dragging them
- 📤 **Export/Import**: Download your tasks as JSON or upload from a file
- 🗑️ **Bulk delete**: Shred all tasks with a single click (with confirmation)

## Usage

### Adding a Task
Type your task in the input field and click "Add" or press Enter.

### Marking as Started
Click on any pending task to mark it as "started". Click again to return to "pending".

### Completing a Task
Check the checkbox next to any task to mark it as "done". Complete tasks show with a green left border and strikethrough text.

### Reordering Tasks
Drag and drop tasks to reorder them by clicking and holding on the handle (⋮⋮) on the left side of each task.

### Toggle Dark Mode
Click the moon/sun icon (🌙/☀️) in the header to switch between light and dark themes.

### Export Tasks
Click the download icon (📥) in the header, then select "Download JSON" to save your tasks as a JSON file.

### Import Tasks
Click the download icon (📥) in the header, then select "Upload JSON" to load tasks from a previously exported file.

### Delete All Tasks
Click the trashcan icon (🗑️) in the header to delete all tasks. A confirmation prompt will appear to prevent accidental deletion.

## Data Storage

Tasks are stored in your browser's local storage, so they persist across page refreshes and browser sessions.
