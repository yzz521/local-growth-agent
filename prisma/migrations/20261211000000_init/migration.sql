-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'OPERATOR');

-- CreateEnum
CREATE TYPE "IndustryCategory" AS ENUM ('BEAUTY_SALON', 'HAIR_SALON', 'NAIL_LASH', 'MEDICAL_AESTHETICS', 'BODY_SPA', 'OTHER_LOCAL');

-- CreateEnum
CREATE TYPE "MerchantStatus" AS ENUM ('ACTIVE', 'PAUSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "PriceTier" AS ENUM ('BUDGET', 'MID_RANGE', 'PREMIUM');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'ADMIN',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "merchants" (
    "id" TEXT NOT NULL,
    "operatorId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "industry" "IndustryCategory" NOT NULL DEFAULT 'BEAUTY_SALON',
    "status" "MerchantStatus" NOT NULL DEFAULT 'ACTIVE',
    "priceTier" "PriceTier" NOT NULL DEFAULT 'MID_RANGE',
    "city" TEXT NOT NULL,
    "district" TEXT,
    "address" TEXT,
    "contactName" TEXT,
    "contactPhone" TEXT,
    "businessHours" TEXT,
    "coreServices" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "targetAudience" TEXT,
    "brandTone" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "merchants_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "merchants_operatorId_status_idx" ON "merchants"("operatorId", "status");

-- CreateIndex
CREATE INDEX "merchants_operatorId_industry_idx" ON "merchants"("operatorId", "industry");

-- AddForeignKey
ALTER TABLE "merchants" ADD CONSTRAINT "merchants_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
