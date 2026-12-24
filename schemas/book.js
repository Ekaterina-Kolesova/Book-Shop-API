const { z } = require("zod");

const createBookSchema = z.object({
  title: z
    .string({ required_error: "title обязателен" })
    .trim()
    .min(1, "title не может быть пустым")
    .max(255, "title слишком длинный"),
  author: z
    .string({ required_error: "author обязателен" })
    .trim()
    .min(1, "author не может быть пустым")
    .max(255, "author слишком длинный"),
  price: z
    .number({ required_error: "price обязателен", invalid_type_error: "price должен быть числом" })
    .positive("price должен быть > 0"),
  stock: z
    .number({ invalid_type_error: "stock должен быть числом" })
    .int("stock должен быть целым")
    .min(0, "stock не может быть отрицательным")
    .optional() 
    .default(0),
  genre_id: z
    .number({ required_error: "genre_id обязателен", invalid_type_error: "genreId должен быть числом" })
    .int("genre_id должен быть целым")
    .positive("genre_id должен быть > 0"),
});

const updateBookSchema = createBookSchema.partial();

const bookListQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "page не может быть меньше 1").default(1),
  limit: z.coerce.number().int().min(1, "limit не может быть меньше 1")
    .max(50, "limit не может быть больше 50").default(10),
  q: z.string().trim().optional(),
  genre_name: z.string().trim().optional(),
  genre_id: z.coerce.number().int().optional(),
  minPrice: z.coerce.number().min(0, "minPrice не может быть отрицательным").optional(),
  maxPrice: z.coerce.number().min(0, "maxPrice не может быть отрицательным").optional(),
  sort: z.enum(["title", "price"], { message: "sort может быть только title или price" }).optional(),
  order: z.enum(["asc", "desc"], { message: "order может быть только asc или desc" }).default("asc"),
  inStock: z.enum(["true", "false"], { message: "inStock может быть только true или false" }).optional(),
});

module.exports = { createBookSchema, updateBookSchema, bookListQuerySchema };