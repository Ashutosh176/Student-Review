-- Daily page views per college (real browsers only).
CREATE TABLE "institution_page_views" (
    "institutionId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "views" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "institution_page_views_pkey" PRIMARY KEY ("institutionId","day")
);

ALTER TABLE "institution_page_views" ADD CONSTRAINT "institution_page_views_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
