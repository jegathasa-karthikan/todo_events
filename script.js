// Load saved tasks from the browser.
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let messageTimer;

function saveTasks() {
    // Save every task change to localStorage.
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function showMessage(message) {
    // Show short feedback after user actions.
    let messageBox = document.getElementById("message");

    messageBox.textContent = message;
    messageBox.classList.add("show");

    clearTimeout(messageTimer);
    messageTimer = setTimeout(function() {
        messageBox.classList.remove("show");
    }, 1800);
}

function updateGreeting() {
    // Display today's date below the heading.
    let greeting = document.getElementById("greeting");
    let today = new Date();
    let dateText = today.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });

    greeting.textContent = "Plan your tasks for " + dateText;
}

function addData() {
    // Add a new active task.
    let input = document.getElementById("userinput");
    let value = input.value.trim();

    if (value === "") {
        showMessage("Please enter a task first.");
        return;
    }

    tasks.push({
        id: Date.now(),
        text: value,
        completed: false
    });

    input.value = "";
    saveTasks();
    updateUI();
    showMessage("Task added successfully.");
}

function toggleTask(id) {
    // Switch task between active and completed.
    let changedTask;

    tasks = tasks.map(task => {
        if (task.id === id) {
            changedTask = {
                ...task,
                completed: !task.completed
            };

            return changedTask;
        }

        return task;
    });

    saveTasks();
    updateUI();

    if (changedTask.completed) {
        showMessage("Task marked as done.");
    } else {
        showMessage("Task moved back to pending.");
    }
}

function deleteTask(id) {
    // Remove one task permanently.
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    updateUI();
    showMessage("Task deleted.");
}

function setFilter(filter) {
    // Change which tasks are visible.
    currentFilter = filter;
    updateUI();

    if (filter === "completed") {
        showMessage("Showing completed tasks.");
    } else if (filter === "pending") {
        showMessage("Showing active tasks.");
    } else {
        showMessage("Showing all tasks.");
    }
}

function getFilteredTasks() {
    // Return tasks based on the selected filter.
    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed);
    }

    if (currentFilter === "pending") {
        return tasks.filter(task => !task.completed);
    }

    return tasks;
}

function updateFilterButtons() {
    // Highlight the selected filter button.
    document.querySelectorAll(".box").forEach(button => {
        button.classList.remove("active");
    });

    if (currentFilter === "all") {
        document.querySelector(".blue").classList.add("active");
    } else if (currentFilter === "completed") {
        document.querySelector(".green").classList.add("active");
    } else {
        document.querySelector(".red").classList.add("active");
    }
}

function updateUI() {
    // Rebuild the task list and update all counters.
    let output = document.getElementById("output");
    let filteredTasks = getFilteredTasks();

    output.innerHTML = "";

    filteredTasks.forEach(task => {
        let div = document.createElement("div");
        let checkbox = document.createElement("input");
        let text = document.createElement("span");
        let deleteButton = document.createElement("button");

        div.className = task.completed ? "task done" : "task";

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", function() {
            toggleTask(task.id);
        });

        text.textContent = task.text;

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", "Delete task");
        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        div.appendChild(checkbox);
        div.appendChild(text);
        div.appendChild(deleteButton);
        output.appendChild(div);
    });

    if (filteredTasks.length === 0) {
        let emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";

        if (currentFilter === "completed") {
            emptyMessage.textContent = "No completed tasks yet.";
        } else if (currentFilter === "pending") {
            emptyMessage.textContent = "No pending tasks right now.";
        } else {
            emptyMessage.textContent = "No tasks yet. Add your first task above.";
        }

        output.appendChild(emptyMessage);
    }

    let completedCount = tasks.filter(task => task.completed).length;
    let activeCount = tasks.filter(task => !task.completed).length;

    document.getElementById("allCount").innerText = tasks.length;
    document.getElementById("doneCount").innerText = completedCount;
    document.getElementById("pendingCount").innerText = activeCount;
    document.getElementById("taskSummary").innerText = tasks.length + " tasks total - " + activeCount + " active - " + completedCount + " completed";

    updateFilterButtons();
}

document.getElementById("userinput").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addData();
    }
});

updateGreeting();
updateUI();
