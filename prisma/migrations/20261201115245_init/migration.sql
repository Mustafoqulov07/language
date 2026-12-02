/*
  Warnings:

  - You are about to drop the column `categoryId` on the `properties` table. All the data in the column will be lost.
  - Added the required column `category_id` to the `properties` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "properties" DROP CONSTRAINT "properties_categoryId_fkey";

-- AlterTable
ALTER TABLE "properties" DROP COLUMN "categoryId",
ADD COLUMN     "category_id" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "properties" ADD CONSTRAINT "properties_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "property_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
