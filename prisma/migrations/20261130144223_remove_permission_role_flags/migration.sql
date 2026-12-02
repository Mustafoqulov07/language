-- CreateEnum
CREATE TYPE "gender" AS ENUM ('male', 'female');

-- CreateEnum
CREATE TYPE "cefrLevel" AS ENUM ('a1', 'a2', 'b1', 'b2', 'c1', 'c2');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(64) NOT NULL,
    "first_name" VARCHAR(32) NOT NULL,
    "last_name" VARCHAR(32) NOT NULL,
    "profile_image" VARCHAR(256),
    "gender" "gender" NOT NULL,
    "birth_date" DATE NOT NULL,
    "password" VARCHAR(128) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(128) NOT NULL,
    "description" VARCHAR(255),

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" SERIAL NOT NULL,
    "resource" VARCHAR(32) NOT NULL,
    "action" VARCHAR(32) NOT NULL,
    "description" VARCHAR(255),

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "role_id" INTEGER NOT NULL,
    "permission_id" INTEGER NOT NULL,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "user_permissions" (
    "user_id" INTEGER NOT NULL,
    "permission_id" INTEGER NOT NULL,
    "is_allowed" BOOLEAN NOT NULL,

    CONSTRAINT "user_permissions_pkey" PRIMARY KEY ("user_id","permission_id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "user_id" INTEGER NOT NULL,
    "role_id" INTEGER NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateTable
CREATE TABLE "languages" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(64) NOT NULL,
    "native_title" VARCHAR(64) NOT NULL,
    "short_code" VARCHAR(8) NOT NULL,
    "is_rtl" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "languages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parts_of_speech" (
    "id" SERIAL NOT NULL,
    "language_id" INTEGER NOT NULL,
    "title" VARCHAR(64) NOT NULL,
    "short_title" VARCHAR(16),
    "description" TEXT,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "parts_of_speech_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "property_categories" (
    "id" SERIAL NOT NULL,
    "language_id" INTEGER NOT NULL,
    "title" VARCHAR(64) NOT NULL,
    "description" TEXT,
    "is_mutually_exclusive" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "property_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pos_property_categories" (
    "part_of_speech_id" INTEGER NOT NULL,
    "property_category_id" INTEGER NOT NULL,

    CONSTRAINT "pos_property_categories_pkey" PRIMARY KEY ("part_of_speech_id","property_category_id")
);

-- CreateTable
CREATE TABLE "properties" (
    "id" SERIAL NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "value" VARCHAR(64) NOT NULL,
    "description" TEXT,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dictionaries" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(128) NOT NULL,
    "description" VARCHAR(255),
    "source_language_id" INTEGER NOT NULL,
    "target_language_id" INTEGER NOT NULL,
    "word_count" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "dictionaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "words" (
    "id" SERIAL NOT NULL,
    "dictionary_id" INTEGER NOT NULL,
    "part_of_speech_id" INTEGER NOT NULL,
    "value" VARCHAR(128) NOT NULL,
    "normalized_value" VARCHAR(128) NOT NULL,

    CONSTRAINT "words_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meanings" (
    "id" SERIAL NOT NULL,
    "word_id" INTEGER NOT NULL,
    "short_value" VARCHAR(128),
    "value" TEXT NOT NULL,
    "normalized_value" TEXT,
    "notes" TEXT,
    "cefr_level" "cefrLevel",
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "meanings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meaning_properties" (
    "meaning_id" INTEGER NOT NULL,
    "property_id" INTEGER NOT NULL,

    CONSTRAINT "meaning_properties_pkey" PRIMARY KEY ("meaning_id","property_id")
);

-- CreateTable
CREATE TABLE "examples" (
    "id" SERIAL NOT NULL,
    "meaning_id" INTEGER NOT NULL,
    "value" TEXT NOT NULL,
    "usage" VARCHAR(255) NOT NULL,

    CONSTRAINT "examples_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pronunciation_categories" (
    "id" SERIAL NOT NULL,
    "language_id" INTEGER NOT NULL,
    "title" VARCHAR(128) NOT NULL,
    "description" VARCHAR(255),
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "pronunciation_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pronunciations" (
    "id" SERIAL NOT NULL,
    "word_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,
    "value" VARCHAR(128) NOT NULL,
    "audio" VARCHAR(256),

    CONSTRAINT "pronunciations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "roles_title_key" ON "roles"("title");

-- CreateIndex
CREATE UNIQUE INDEX "languages_title_key" ON "languages"("title");

-- CreateIndex
CREATE UNIQUE INDEX "languages_native_title_key" ON "languages"("native_title");

-- CreateIndex
CREATE UNIQUE INDEX "languages_short_code_key" ON "languages"("short_code");

-- CreateIndex
CREATE UNIQUE INDEX "parts_of_speech_language_id_title_key" ON "parts_of_speech"("language_id", "title");

-- CreateIndex
CREATE UNIQUE INDEX "property_categories_language_id_title_key" ON "property_categories"("language_id", "title");

-- CreateIndex
CREATE UNIQUE INDEX "pronunciation_categories_language_id_title_key" ON "pronunciation_categories"("language_id", "title");

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_permissions" ADD CONSTRAINT "user_permissions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_permissions" ADD CONSTRAINT "user_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parts_of_speech" ADD CONSTRAINT "parts_of_speech_language_id_fkey" FOREIGN KEY ("language_id") REFERENCES "languages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "property_categories" ADD CONSTRAINT "property_categories_language_id_fkey" FOREIGN KEY ("language_id") REFERENCES "languages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_property_categories" ADD CONSTRAINT "pos_property_categories_part_of_speech_id_fkey" FOREIGN KEY ("part_of_speech_id") REFERENCES "parts_of_speech"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pos_property_categories" ADD CONSTRAINT "pos_property_categories_property_category_id_fkey" FOREIGN KEY ("property_category_id") REFERENCES "property_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "property_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dictionaries" ADD CONSTRAINT "dictionaries_source_language_id_fkey" FOREIGN KEY ("source_language_id") REFERENCES "languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dictionaries" ADD CONSTRAINT "dictionaries_target_language_id_fkey" FOREIGN KEY ("target_language_id") REFERENCES "languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "words" ADD CONSTRAINT "words_dictionary_id_fkey" FOREIGN KEY ("dictionary_id") REFERENCES "dictionaries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "words" ADD CONSTRAINT "words_part_of_speech_id_fkey" FOREIGN KEY ("part_of_speech_id") REFERENCES "parts_of_speech"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meanings" ADD CONSTRAINT "meanings_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meaning_properties" ADD CONSTRAINT "meaning_properties_meaning_id_fkey" FOREIGN KEY ("meaning_id") REFERENCES "meanings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meaning_properties" ADD CONSTRAINT "meaning_properties_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "examples" ADD CONSTRAINT "examples_meaning_id_fkey" FOREIGN KEY ("meaning_id") REFERENCES "meanings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pronunciation_categories" ADD CONSTRAINT "pronunciation_categories_language_id_fkey" FOREIGN KEY ("language_id") REFERENCES "languages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pronunciations" ADD CONSTRAINT "pronunciations_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pronunciations" ADD CONSTRAINT "pronunciations_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "pronunciation_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
