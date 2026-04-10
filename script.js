/**
 * TodoApp Class
 * Object-oriented structure for modular and maintainable code
 */
class TodoApp {
    constructor() {
        this.STORAGE_KEY = 'tasks';
        this.tasks = this.loadTasks();
        this.init();
    }

    /** Initialize app */
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.render();
        this.initTheme();
    }

    /** Cache DOM elements */
    cacheDOM() {
        this.taskInput = document.getElementById('taskInput');
        this.addButton = document.getElementById('addButton');
        this.taskList = document.getElementById('taskList');
        this.taskCountElement = document.getElementById('taskCount');
        this.emptyState = document.getElementById('emptyState');
        this.themeToggle = document.getElementById("themeToggle");
    }

    /** Attach event listeners */
    bindEvents() {
        this.addButton.addEventListener('click', () => this.addTask());

        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // Event delegation for task interactions
        this.taskList.addEventListener('click', (e) => this.handleListClick(e));
        this.themeToggle.addEventListener("click", () => this.toggleTheme());
    }

    /** Load tasks from localStorage */
    loadTasks() {
        try {
            return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
        } catch (error) {
            console.error('Error loading tasks:', error);
            return [];
        }
    }

    /** Save tasks to localStorage */
    saveTasks() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.tasks));
    }

    /** Handle clicks inside task list */
    handleListClick(e) {
        const contentDiv = e.target.closest('.task-content');
        if (contentDiv) {
            const taskItem = contentDiv.closest('.task-item');
            const index = Number(taskItem.dataset.index);
            this.toggleTask(index, taskItem);
            return;
        }

        const deleteBtn = e.target.closest('.delete-btn');
        if (deleteBtn) {
            const taskItem = deleteBtn.closest('.task-item');
            const index = Number(taskItem.dataset.index);
            this.deleteTask(index, taskItem);
        }
    }

    /** Add new task */
    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) return;

        const newTask = {
            id: Date.now(),
            text,
            completed: false
        };

        this.tasks.push(newTask);
        this.saveTasks();

        this.taskInput.value = '';
        this.updateEmptyState();
        this.updateCounter();

        const index = this.tasks.length - 1;
        const taskElement = this.createTaskElement(newTask, index);

        taskElement.classList.add('slide-in');
        this.taskList.appendChild(taskElement);

        setTimeout(() => taskElement.classList.remove('slide-in'), 300);
    }

    /** Toggle task completion */
    toggleTask(index, element) {
        if (!this.tasks[index]) return;

        this.tasks[index].completed = !this.tasks[index].completed;
        this.saveTasks();

        element.classList.toggle('completed', this.tasks[index].completed);
    }

    /** Delete task with animation */
    deleteTask(index, element) {
        element.classList.add('removing');

        setTimeout(() => {
            this.tasks.splice(index, 1);
            this.saveTasks();

            element.remove();
            this.updateIndices();

            this.updateEmptyState();
            this.updateCounter();
        }, 300);
    }

    /** Update indices after deletion */
    updateIndices() {
        const items = this.taskList.querySelectorAll('.task-item');
        items.forEach((item, index) => {
            item.dataset.index = index;
        });
    }

    /** Prevent XSS by escaping user input */
    escapeHTML(str) {
        const div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    }

    /** Update task counter */
    updateCounter() {
        const count = this.tasks.length;
        this.taskCountElement.textContent =
            count === 1 ? '1 Task' : `${count} Tasks`;
    }

    /** Toggle empty state UI */
    updateEmptyState() {
        this.emptyState.style.display =
            this.tasks.length === 0 ? 'block' : 'none';
    }

    initTheme() {
        const savedTheme = localStorage.getItem("theme");
        if (savedTheme === "dark") {
            document.body.classList.add("dark");
        }
    }

    toggleTheme() {
        document.body.classList.toggle("dark");

        const isDark = document.body.classList.contains("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
    }

    /** Create task DOM element */
    createTaskElement(task, index) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.index = index;

        const checkIcon = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
        `;

        const trashIcon = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 6h18"></path>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
            </svg>
        `;

        li.innerHTML = `
            <div class="task-content">
                <div class="task-checkbox-container">${checkIcon}</div>
                <span class="task-text">${this.escapeHTML(task.text)}</span>
            </div>
            <button class="delete-btn" aria-label="Delete task">
                ${trashIcon}
            </button>
        `;

        return li;
    }

    /** Initial render */
    render() {
        this.taskList.innerHTML = '';
        this.updateEmptyState();
        this.updateCounter();

        const fragment = document.createDocumentFragment();

        this.tasks.forEach((task, index) => {
            fragment.appendChild(this.createTaskElement(task, index));
        });

        this.taskList.appendChild(fragment);
    }
}

/** Initialize app after DOM loads */
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});