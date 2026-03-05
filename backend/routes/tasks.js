const express = require("express");
const router = express.Router();
const database = require("../db");

/* ============================= */
/* Helper: HTML Escape (XSS)     */
/* ============================= */

function escapeHtml(value) {
    if (typeof value !== "string") return "";

    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* ============================= */
/* GET /tasks                    */
/* ============================= */

router.get("/", (request, response) => {
    console.log("GET /tasks", request.query);

    const filter = request.query.filter || "all";
    const page = parseInt(request.query.page) || 1;
    const limit = parseInt(request.query.limit) || 5;

    const offset = (page - 1) * limit;

    let query = "SELECT * FROM tasks";
    let conditions = [];

    if (filter === "active") {
        conditions.push("completed = 0");
    }

    if (filter === "completed") {
        conditions.push("completed = 1");
    }

    if (conditions.length > 0) {
        query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY id DESC";
    query += " LIMIT ? OFFSET ?";

    database.all(query, [limit, offset], (error, rows) => {
        if (error) {
            return response.status(500).json({ error: error.message });
        }

        response.json(rows);
    });
});

/* ============================= */
/* POST /tasks                   */
/* ============================= */

router.post("/", (request, response) => {
    console.log("POST /tasks", request.body);

    const text = escapeHtml(request.body.text);
    const completed = request.body.completed ? 1 : 0;

    database.run(
        "INSERT INTO tasks (text, completed) VALUES (?, ?)",
        [text, completed],
        function (error) {
            if (error) {
                return response.status(500).json({ error: error.message });
            }

            response.json({
                id: this.lastID,
                text,
                completed
            });
        }
    );
});

/* ============================= */
/* PATCH /tasks/:id              */
/* ============================= */

router.patch("/:id", (request, response) => {
    console.log("PATCH /tasks/:id", request.params.id, request.body);

    const id = request.params.id;
    const text = escapeHtml(request.body.text);
    const completed = request.body.completed ? 1 : 0;

    database.run(
        "UPDATE tasks SET text = ?, completed = ? WHERE id = ?",
        [text, completed, id],
        function (error) {
            if (error) {
                return response.status(500).json({ error: error.message });
            }

            response.json({ updated: this.changes });
        }
    );
});

/* ============================= */
/* DELETE /tasks/:id             */
/* ============================= */

router.delete("/:id", (request, response) => {
    console.log("DELETE /tasks/:id", request.params.id);

    const id = request.params.id;

    database.run(
        "DELETE FROM tasks WHERE id = ?",
        [id],
        function (error) {
            if (error) {
                return response.status(500).json({ error: error.message });
            }

            response.json({ deleted: this.changes });
        }
    );
});

/* ============================= */
/* DELETE /tasks/completed       */
/* ============================= */

router.delete("/completed/all", (request, response) => {
    console.log("DELETE /tasks/completed");

    database.run(
        "DELETE FROM tasks WHERE completed = 1",
        function (error) {
            if (error) {
                return response.status(500).json({ error: error.message });
            }

            response.json({ deleted: this.changes });
        }
    );
});

module.exports = router;