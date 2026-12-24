const { z } = require("zod");

const genreSchema = z.object({
  genre_name: z
    .string({ message: "genre_name — строка" })
    .trim()
    .min(2, "genre_name должен состоять по крайней мере из 2х символов")
    .max(20, "genre_name слишком длинное"),
});

module.exports = { genreSchema };
