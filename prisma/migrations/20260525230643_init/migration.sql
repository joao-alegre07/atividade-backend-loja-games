-- CreateTable
CREATE TABLE "Genero" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Plataforma" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Jogo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "idGenero" INTEGER NOT NULL,
    CONSTRAINT "Jogo_idGenero_fkey" FOREIGN KEY ("idGenero") REFERENCES "Genero" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "JogoPlataforma" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "idJogo" INTEGER NOT NULL,
    "idPlataforma" INTEGER NOT NULL,
    CONSTRAINT "JogoPlataforma_idJogo_fkey" FOREIGN KEY ("idJogo") REFERENCES "Jogo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "JogoPlataforma_idPlataforma_fkey" FOREIGN KEY ("idPlataforma") REFERENCES "Plataforma" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
