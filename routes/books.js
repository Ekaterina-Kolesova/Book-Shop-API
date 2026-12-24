const express = require("express");
const pool = require("../db_conn");
const HttpError = require("../errors/HttpError");
const validate = require("../middleware/validate");
const checkApiKey = require("../middleware/checkApiKey");
const {
  createBookSchema,
  updateBookSchema,
  bookListQuerySchema,
} = require("../schemas/book");

const router = express.Router();

// GET /api/books 
router.get("/", validate(bookListQuerySchema, "query"), async (req, res, next) => {
  try {
    const {
      page,
      limit,
      q,
      genre_name,
      genre_id,
      minPrice,
      maxPrice,
      sort,
      order,
      inStock,
    } = req.validated.query;

    const where = [];
    const params = [];

    if (q) {
      params.push(`%${q}%`);
      where.push(`(b.title ILIKE $${params.length} OR b.author ILIKE $${params.length})`);
    }

    if (genre_name) {
      params.push(`%${genre_name}%`);
      where.push(`g.genre_name ILIKE $${params.length}`);
    }

    if (genre_id !== undefined) {
      params.push(genre_id);
      where.push(`b.genre_id = $${params.length}`);
    }

    if (minPrice !== undefined) {
      params.push(minPrice);
      where.push(`b.price >= $${params.length}`);
    }

    if (maxPrice !== undefined) {
      params.push(maxPrice);
      where.push(`b.price <= $${params.length}`);
    }

    if (inStock !== undefined) {
      if (inStock === "true") {
        where.push(`b.stock > 0`);
      } else {
        where.push(`b.stock = 0`);
      }
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    // Белый список колонок для ORDER BY 
    const sortMap = { title: "b.title", price: "b.price" };
    const sortCol = sort ? sortMap[sort] : "b.id";
    const orderSql = sort ? (order === "desc" ? "DESC" : "ASC") : "ASC";

    const totalResult = await pool.query(
      `SELECT count(*)::int AS total
       FROM books b
       JOIN genres g ON g.id = b.genre_id
       ${whereSql}`,
      params
    );
    const total = totalResult.rows[0].total;
    const pages = Math.ceil(total / limit);

    const offset = (page - 1) * limit;
    params.push(limit, offset);

    const dataResult = await pool.query(
      `SELECT b.id, b.title, b.author, b.price, b.stock, b.genre_id, g.genre_name
       FROM books b
       JOIN genres g ON g.id = b.genre_id
       ${whereSql}
       ORDER BY ${sortCol} ${orderSql}, b.id ASC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const data = dataResult.rows.map((r) => ({ ...r, price: Number(r.price) }));

    res.status(200).json({
      data,
      meta: { page, limit, total, pages },
    });
  } 
  catch (err) {
    next(err);
  }
});

// GET /api/books/:id
router.get("/:id", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM books WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) {
      return next(new HttpError(404, "Книга не найдена"));
    }
    const book = result.rows[0];
    res.json({ ...book, price: Number(book.price) });
  } 
  catch (err) {
    next(err);
  }
});

// POST /api/books
router.post("/", checkApiKey, validate(createBookSchema), async (req, res, next) => {
  try {
    const { title, author, price, stock, genre_id } = req.validated.body;

    const genre = await pool.query("SELECT id FROM genres WHERE id = $1", [genre_id]);
    if (genre.rows.length === 0) {
      return next(new HttpError(400, "Жанр не найден"));
    }

    const result = await pool.query(
      `INSERT INTO books (title, author, price, stock, genre_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, author, price, stock, genre_id]
    );
    const book = result.rows[0];
    res.status(201).json({ ...book, price: Number(book.price) });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/books/:id
router.patch("/:id", checkApiKey, validate(updateBookSchema), async (req, res, next) => {
  try {
    const fields = req.validated.body;
    const keys = Object.keys(fields);

    if (keys.length === 0) {
      return next(new HttpError(400, "Нет полей для обновления"));
    }

    if (fields.genre_id !== undefined) {
      const genre = await pool.query("SELECT id FROM genres WHERE id = $1", [fields.genre_id]);
      if (genre.rows.length === 0) {
        return next(new HttpError(400, "Жанр не найден"));
      }
    }

    const ALLOWED = ["title", "author", "price", "stock", "genre_id"];
    const set = [];
    const params = [];

    for (const key of keys) {
      if (!ALLOWED.includes(key)) continue;
      params.push(fields[key]);
      set.push(`${key} = $${params.length}`);
    }

    if (set.length === 0) {
      return next(new HttpError(400, "Нет допустимых полей для обновления"));
    }

    params.push(req.params.id);

    const result = await pool.query(
      `UPDATE books SET ${set.join(", ")} WHERE id = $${params.length} RETURNING *`,
      params
    );
    if (result.rows.length === 0) {
      return next(new HttpError(404, "Книга не найдена"));
    }
    const book = result.rows[0];
    res.json({ ...book, price: Number(book.price) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/books/:id
router.delete("/:id", checkApiKey, async (req, res, next) => {
  try {
    const result = await pool.query("DELETE FROM books WHERE id = $1 RETURNING id", [req.params.id]);
    if (result.rows.length === 0) {
      return next(new HttpError(404, "Книга не найдена"));
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;