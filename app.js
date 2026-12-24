require("dotenv").config();

const express = require("express");
const logger = require("./middleware/logger");
const checkApiKey = require("./middleware/checkApiKey");
const errorHandler = require("./middleware/errorHandler");

const genresRouter = require("./routes/genres");
const booksRouter = require("./routes/books");

const app = express();

app.use(express.json());
app.use(logger);

app.use("/api/genres", genresRouter);
app.use("/api/books", booksRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));