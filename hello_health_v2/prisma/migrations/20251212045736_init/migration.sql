-- CreateTable
CREATE TABLE "pengguna" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "administrasi" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "admin" TEXT NOT NULL,

    CONSTRAINT "administrasi_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pengguna_email_key" ON "pengguna"("email");

-- CreateIndex
CREATE UNIQUE INDEX "administrasi_email_key" ON "administrasi"("email");