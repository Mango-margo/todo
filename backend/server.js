const express = require("express");
const tasksRoutes = require("./routes/tasks");

const application = express();

/* ============================= */
/* Anti-DoS: Limit JSON size     */
/* ============================= */

application.use(express.json({ limit: "10kb" }));
application.use(express.urlencoded({ extended: true, limit: "10kb" }));

/* ============================= */
/* CORS (разрешить всем)         */
/* ============================= */

application.use((request, response, next) => {
    response.setHeader("Access-Control-Allow-Origin", "*");
    response.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type");
    next();
});

/* ============================= */
/* Log all requests              */
/* ============================= */

application.use((request, response, next) => {
    console.log(`${request.method} ${request.url}`);
    next();
});

/* ============================= */
/* Routes                        */
/* ============================= */

application.use("/tasks", tasksRoutes);

/* ============================= */
/* Error handler                 */
/* ============================= */

application.use((error, request, response, next) => {
    console.error(error.stack);
    response.status(500).json({ error: error.message });
});

/* ============================= */

application.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});