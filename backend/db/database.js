const sqlite3 = require("sqlite3").verbose();

const database = new sqlite3.Database("./database.sqlite", (error) => {
    if (error) {
        console.error("Database connection error:", error.message);
    } else {
        console.log("Connected to SQLite database");
    }
});

database.serialize(() => {
    database.run(`
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            text TEXT NOT NULL,
            completed BOOLEAN NOT NULL DEFAULT 0
        )
    `);
});

module.exports = database;