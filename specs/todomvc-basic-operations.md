# TodoMVC Application - Basic Operations Test Plan

## Application Overview

The TodoMVC application is a React-based todo list manager that demonstrates standard todo application functionality.
The application provides comprehensive task management capabilities with a clean, intuitive interface.

**Target URL:** https://demo.playwright.dev/todomvc

### Key Features

- **Task Management**: Add, edit, complete, and delete individual todos
- **Bulk Operations**: Mark all todos as complete/incomplete and clear all completed todos
- **Filtering System**: View todos by All, Active, or Completed status with URL routing support
- **Real-time Counter**: Display of active (incomplete) todo count
- **Interactive UI**: Hover states, edit-in-place functionality, and responsive design
- **State Persistence**: Maintains state during session navigation

---

## Test Scenarios

### 1. Adding New Todos

**Seed:** `tests/ai-agents/seed.spec.ts`

#### 1.1 Add Valid Todo

**Steps:**

1. Click in the "What needs to be done?" input field
2. Type "Buy groceries"
3. Press Enter key

**Expected Results:**

- Todo appears in the list with unchecked checkbox
- Counter shows "1 item left"
- Input field is cleared and ready for next entry
- Todo list controls become visible (Mark all as complete checkbox)

#### 1.2 Add Multiple Todos

**Steps:**

1. Add todo "Task 1"
2. Add todo "Task 2"
3. Add todo "Task 3"

**Expected Results:**

- All three todos appear in the list in order
- Counter shows "3 items left"

#### 1.3 Add Empty Todo (Negative Test)

**Steps:**

1. Click in the input field
2. Press Enter without typing anything

**Expected Results:**

- No todo is added
- Counter remains unchanged

---

### 2. Completing Todos

#### 2.1 Complete Single Todo

**Steps:**

1. Add todo "Complete me"
2. Click the checkbox next to the todo

**Expected Results:**

- Todo text has strikethrough styling
- Checkbox is checked
- Counter decreases by 1
- "Clear completed" button appears

#### 2.2 Uncomplete a Todo

**Steps:**

1. Add and complete a todo
2. Click the checkbox again to uncomplete

**Expected Results:**

- Strikethrough is removed
- Checkbox is unchecked
- Counter increases by 1

---

### 3. Filtering Todos

#### 3.1 Filter Active Todos

**Steps:**

1. Add 3 todos
2. Complete 1 todo
3. Click "Active" filter

**Expected Results:**

- Only 2 active (uncompleted) todos are visible
- URL changes to include "#/active"

#### 3.2 Filter Completed Todos

**Steps:**

1. From previous state, click "Completed" filter

**Expected Results:**

- Only 1 completed todo is visible
- URL changes to include "#/completed"

#### 3.3 Show All Todos

**Steps:**

1. Click "All" filter

**Expected Results:**

- All 3 todos are visible
- URL changes to base URL or "#/"

---

### 4. Editing Todos

#### 4.1 Edit Todo Text

**Steps:**

1. Add todo "Original text"
2. Double-click on the todo text
3. Clear and type "Updated text"
4. Press Enter

**Expected Results:**

- Todo text is updated to "Updated text"
- Edit mode is exited

#### 4.2 Cancel Edit

**Steps:**

1. Double-click on a todo to edit
2. Press Escape key

**Expected Results:**

- Original text is preserved
- Edit mode is exited

---

### 5. Deleting Todos

#### 5.1 Delete Single Todo

**Steps:**

1. Add todo "Delete me"
2. Hover over the todo
3. Click the X (destroy) button

**Expected Results:**

- Todo is removed from the list
- Counter is updated

---

### 6. Bulk Operations

#### 6.1 Mark All Complete

**Steps:**

1. Add 3 todos
2. Click the "Mark all as complete" checkbox

**Expected Results:**

- All todos are marked as completed
- Counter shows "0 items left"

#### 6.2 Clear Completed

**Steps:**

1. Complete some todos
2. Click "Clear completed" button

**Expected Results:**

- All completed todos are removed
- Only active todos remain

