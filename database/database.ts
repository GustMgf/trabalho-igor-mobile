import * as SQLite from 'expo-sqlite';

export type User = {
  id: number;
  nome: string;
  email: string;
  senha: string;
  cidade: string | null;
};

export type UserInput = {
  nome: string;
  email: string;
  senha: string;
  cidade: string;
};

export type Book = {
  id: number;
  titulo: string;
  autor: string;
  genero: string | null;
  descricao: string | null;
  estado: string | null;
  imagem: string | null;
  usuario_id: number | null;
  dono_nome: string | null;
  dono_email: string | null;
  dono_cidade: string | null;
};

export type BookInput = {
  titulo: string;
  autor: string;
  genero?: string;
  descricao?: string;
  estado?: string;
  imagem?: string;
};

const db = SQLite.openDatabaseSync('bookswap.db');

async function ensureBookUserColumn() {
  const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(livros);');
  const hasUserId = columns.some((column) => column.name === 'usuario_id');
  const hasImage = columns.some((column) => column.name === 'imagem');

  if (!hasUserId) {
    await db.execAsync('ALTER TABLE livros ADD COLUMN usuario_id INTEGER;');
  }

  if (!hasImage) {
    await db.execAsync('ALTER TABLE livros ADD COLUMN imagem TEXT;');
  }
}

export async function initDatabase() {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT,
      email TEXT UNIQUE,
      senha TEXT,
      cidade TEXT
    );

    CREATE TABLE IF NOT EXISTS livros (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT,
      autor TEXT,
      genero TEXT,
      descricao TEXT,
      estado TEXT,
      imagem TEXT,
      usuario_id INTEGER
    );

    CREATE TABLE IF NOT EXISTS sessao (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      usuario_id INTEGER
    );
  `);

  await ensureBookUserColumn();
}

export async function createUser(user: UserInput) {
  await initDatabase();

  const result = await db.runAsync(
    `INSERT INTO usuarios (nome, email, senha, cidade)
     VALUES (?, ?, ?, ?);`,
    [
      user.nome.trim(),
      user.email.trim().toLowerCase(),
      user.senha,
      user.cidade.trim(),
    ]
  );

  await setLoggedUser(Number(result.lastInsertRowId));
  return result;
}

export async function loginUser(email: string, senha: string) {
  await initDatabase();

  const user = await db.getFirstAsync<User>(
    'SELECT * FROM usuarios WHERE email = ? AND senha = ?;',
    [email.trim().toLowerCase(), senha]
  );

  if (user) {
    await setLoggedUser(user.id);
  }

  return user;
}

export async function setLoggedUser(userId: number) {
  await initDatabase();

  await db.runAsync(
    `INSERT OR REPLACE INTO sessao (id, usuario_id)
     VALUES (1, ?);`,
    [userId]
  );
}

export async function getLoggedUser() {
  await initDatabase();

  return db.getFirstAsync<User>(
    `SELECT usuarios.*
     FROM usuarios
     INNER JOIN sessao ON sessao.usuario_id = usuarios.id
     WHERE sessao.id = 1;`
  );
}

export async function logoutUser() {
  await initDatabase();
  await db.runAsync('DELETE FROM sessao WHERE id = 1;');
}

export async function updateUser(id: number, user: UserInput) {
  await initDatabase();

  return db.runAsync(
    `UPDATE usuarios
     SET nome = ?, email = ?, senha = ?, cidade = ?
     WHERE id = ?;`,
    [
      user.nome.trim(),
      user.email.trim().toLowerCase(),
      user.senha,
      user.cidade.trim(),
      id,
    ]
  );
}

const bookSelect = `
  SELECT
    livros.*,
    usuarios.nome AS dono_nome,
    usuarios.email AS dono_email,
    usuarios.cidade AS dono_cidade
  FROM livros
  LEFT JOIN usuarios ON usuarios.id = livros.usuario_id
`;

export async function getAllBooks() {
  await initDatabase();

  return db.getAllAsync<Book>(`${bookSelect} ORDER BY livros.id DESC;`);
}

export async function getRecentBooks(limit = 4) {
  await initDatabase();

  return db.getAllAsync<Book>(
    `${bookSelect} ORDER BY livros.id DESC LIMIT ?;`,
    [limit]
  );
}

export async function getBookById(id: number) {
  await initDatabase();

  return db.getFirstAsync<Book>(
    `${bookSelect} WHERE livros.id = ?;`,
    [id]
  );
}

export async function addBook(book: BookInput, userId: number) {
  await initDatabase();

  return db.runAsync(
    `INSERT INTO livros (titulo, autor, genero, descricao, estado, imagem, usuario_id)
     VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [
      book.titulo.trim(),
      book.autor.trim(),
      book.genero?.trim() ?? '',
      book.descricao?.trim() ?? '',
      book.estado?.trim() ?? '',
      book.imagem?.trim() ?? '',
      userId,
    ]
  );
}

export async function updateBook(id: number, book: BookInput, userId: number) {
  await initDatabase();

  return db.runAsync(
    `UPDATE livros
     SET titulo = ?, autor = ?, genero = ?, descricao = ?, estado = ?, imagem = ?
     WHERE id = ? AND usuario_id = ?;`,
    [
      book.titulo.trim(),
      book.autor.trim(),
      book.genero?.trim() ?? '',
      book.descricao?.trim() ?? '',
      book.estado?.trim() ?? '',
      book.imagem?.trim() ?? '',
      id,
      userId,
    ]
  );
}

export async function deleteBook(id: number, userId: number) {
  await initDatabase();

  return db.runAsync(
    'DELETE FROM livros WHERE id = ? AND usuario_id = ?;',
    [id, userId]
  );
}
