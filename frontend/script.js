let currentFilter = "all";
let currentPage = 1;
let tasksPerPage = 5;

const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");
const selectAll = document.getElementById("selectAll");
const deleteCompletedButton = document.getElementById("deleteCompletedButton");
const tabs = document.querySelectorAll(".tab");
const pageInfo = document.getElementById("pageInfo");

const SERVER_URL = "http://localhost:3000/tasks";

/* Загрузка задач с сервера */

async function loadTasks() {
    try {
        const response = await fetch(
            `${SERVER_URL}?filter=${currentFilter}&page=${currentPage}&limit=${tasksPerPage}`
        );
        const tasks = await response.json();
        renderTasks(tasks);
        updateCounters();
    } catch (error) {
        console.error("Ошибка загрузки задач:", error);
    }
}

document.addEventListener("DOMContentLoaded", loadTasks);

/* Добавление задачи         */

addButton.addEventListener("click", addTask);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") addTask();
    if (event.key === "Escape") taskInput.value = "";
});

async function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    await fetch(SERVER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, completed: false })
    });

    taskInput.value = "";
    taskInput.focus();
    currentPage = 1;
    loadTasks();
}
/* Отрисовка задач           */
function renderTasks(tasks) {
    taskList.innerHTML = "";

    tasks.forEach(task => {
        const listItem = document.createElement("li");

        // Чекбокс
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed === 1;

        // Текст задачи
        const span = document.createElement("span");
        span.textContent = task.text;
        span.classList.toggle("completed", task.completed === 1);

        // Локальное обновление при смене чекбокса
        checkbox.addEventListener("change", async () => {
            const newCompleted = checkbox.checked ? 1 : 0;
            span.classList.toggle("completed", newCompleted === 1);

            try {
                await fetch(`${SERVER_URL}/${task.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text: task.text, completed: newCompleted })
                });
                updateCounters(); // обновляем счётчики без перерисовки всего списка
            } catch (error) {
                console.error("Ошибка обновления статуса задачи:", error);
            }
        });

        // Редактирование задачи
        span.addEventListener("dblclick", () => editTask(task.id, span, task.completed));

        // Кнопка удаления
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Удалить";
        deleteBtn.addEventListener("click", async () => {
            await deleteTask(task.id);
        });

        listItem.append(checkbox, span, deleteBtn);
        taskList.appendChild(listItem);
    });

    pageInfo.textContent = `Страница ${currentPage}`;
}

/* Удаление одной задачи     */

async function deleteTask(id) {
    try {
        await fetch(`${SERVER_URL}/${id}`, { method: "DELETE" });
        loadTasks();
    } catch (error) {
        console.error("Ошибка удаления задачи:", error);
    }
}

/* Удаление выполненных      */
deleteCompletedButton.addEventListener("click", async () => {
    try {
        await fetch(`${SERVER_URL}/completed/all`, { method: "DELETE" });
        loadTasks();
    } catch (error) {
        console.error("Ошибка удаления выполненных задач:", error);
    }
});

/* Редактирование задачи     */

function editTask(id, element, completed) {
    const input = document.createElement("input");
    input.value = element.textContent;
    element.replaceWith(input);
    input.focus();

    input.addEventListener("keydown", async event => {
        if (event.key === "Enter") {
            const newText = input.value.trim();
            if (!newText) return;

            try {
                await fetch(`${SERVER_URL}/${id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text: newText, completed })
                });
                loadTasks();
            } catch (error) {
                console.error("Ошибка редактирования задачи:", error);
            }
        }
        if (event.key === "Escape") loadTasks();
    });
}

/* Вкладки фильтра           */
tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");

        currentFilter = tab.getAttribute("data-filter");
        currentPage = 1;
        loadTasks();
    });
});

/* Пагинация                 */
document.getElementById("previousPageButton").addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        loadTasks();
    }
});

document.getElementById("nextPageButton").addEventListener("click", () => {
    currentPage++;
    loadTasks();
});

/* Выбрать все               */
selectAll.addEventListener("change", async () => {
    try {
        const response = await fetch(`${SERVER_URL}?filter=all&page=1&limit=1000`);
        const tasks = await response.json();

        for (const task of tasks) {
            await fetch(`${SERVER_URL}/${task.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: task.text, completed: selectAll.checked })
            });
        }
        loadTasks();
    } catch (error) {
        console.error("Ошибка при выборе всех задач:", error);
    }
});

/* Счётчики                  */
async function updateCounters() {
    try {
        const response = await fetch(`${SERVER_URL}?filter=all&page=1&limit=1000`);
        const tasks = await response.json();

        document.getElementById("countAll").textContent = tasks.length;
        document.getElementById("countActive").textContent = tasks.filter(t => t.completed === 0).length;
        document.getElementById("countCompleted").textContent = tasks.filter(t => t.completed === 1).length;
    } catch (error) {
        console.error("Ошибка обновления счётчиков:", error);
    }
}