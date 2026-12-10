-- AlterTable
ALTER TABLE "Player" ADD COLUMN     "highlights" TEXT[],
ADD COLUMN     "sourceTitle" TEXT,
ADD COLUMN     "sourceUrl" TEXT,
ADD COLUMN     "why" TEXT,
ADD COLUMN     "wydadYears" TEXT;

-- CreateTable
CREATE TABLE "Lineup" (
    "id" SERIAL NOT NULL,
    "season" TEXT NOT NULL,
    "match" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "opponent" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "players" JSONB NOT NULL,
    "sourceTitle" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,

    CONSTRAINT "Lineup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Lineup_season_idx" ON "Lineup"("season");
