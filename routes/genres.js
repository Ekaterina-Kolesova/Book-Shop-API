const express = require("express");
const pool = require("../db_conn");
const HttpError = require("../errors/HttpError");
const validate = require("../middleware/validate");
const checkApiKey = require("../middleware/checkApiKey");
const { genreSchema } = require("../schemas/genre");

const router = express.Router();

// GET /api/genres
router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM genres ORDER BY id");
    res.json(result.rows);
  } 
  catch (err) {
    next(err);
  }
});

// GET /api/genres/:id
router.get("/:id", async (req, res, next) => {
  try {
    const result = await pool.query(`SELECT * FROM genres WHERE id = ${req.params.id}`);
    if (result.rows.length === 0) {
      return next(new HttpError(404, "Жанр не найден"));
    }
    res.json(result.rows[0]);
  } 
  catch (err) {
    next(err);
  }
});

// GET /api/genres/:id/books
router.get("/:id/books", async (req, res, next) => {
  try {
    const genre = await pool.query("SELECT id FROM genres WHERE id = $1", [req.params.id]);
    if (genre.rows.length === 0) {
      return next(new HttpError(404, "Жанр не найден"));
    }

    const result = await pool.query(
      `SELECT id, title, author, price, stock, genre_id
       FROM books WHERE genre_id = $1 ORDER BY id`,
      [req.params.id]
    );
    res.json(result.rows.map((r) => ({ ...r, price: Number(r.price) })));
  } 
  catch (err) {
    next(err);
  }
});

// POST /api/genres
router.post("/", checkApiKey, validate(genreSchema), async (req, res, next) => {
  try {
    const { genre_name } = req.validated.body;
    const result = await pool.query(
      "INSERT INTO genres (genre_name) VALUES ($1) RETURNING *",
      [genre_name]
    );
    res.status(201).json(result.rows[0]);
  }
   catch (err) {
    next(err);
  }
});

module.exports = router;