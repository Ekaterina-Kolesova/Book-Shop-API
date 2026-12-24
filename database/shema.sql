DROP TABLE IF EXISTS books CASCADE;
DROP TABLE IF EXISTS genres CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL CHECK (char_length(name) >= 2),
    email         VARCHAR(255) NOT NULL UNIQUE,
    password      VARCHAR(64)  NOT NULL CHECK (char_length(password) >= 6),
    role          VARCHAR(10)  NOT NULL DEFAULT 'client'
                  CHECK (role IN ('client', 'admin'))
);


CREATE TABLE genres (
    id         SERIAL PRIMARY KEY,
    genre_name VARCHAR(100) NOT NULL UNIQUE
               CHECK (char_length(genre_name) >= 2)
);

CREATE TABLE books (
    id        SERIAL PRIMARY KEY,
    title      VARCHAR(200) NOT NULL CHECK (char_length(title) >= 1),
    author    VARCHAR(200) NOT NULL CHECK (char_length(author) >= 2),
    genre_id     INTEGER NOT NULL,
    price     NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),

    CONSTRAINT books_genre_fk
        FOREIGN KEY (genre_id) REFERENCES genres(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

