BEGIN;

ALTER TABLE "WorkflowRun" ADD COLUMN IF NOT EXISTS "status" TEXT;
UPDATE "WorkflowRun" SET "status" = 'unknown' WHERE "status" IS NULL;
ALTER TABLE "WorkflowRun" ALTER COLUMN "status" SET DEFAULT 'queued';
ALTER TABLE "WorkflowRun" ALTER COLUMN "status" SET NOT NULL;

ALTER TABLE "WorkflowRun" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "WorkflowRun" ADD COLUMN IF NOT EXISTS "finishedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "WorkflowRunStep" (
    "id" TEXT NOT NULL,
    "workflowRunId" TEXT NOT NULL,
    "stage" INTEGER NOT NULL,
    "actionName" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "message" TEXT,
    "durationMs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WorkflowRunStep_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "WorkflowRunStep_workflowRunId_fkey" FOREIGN KEY ("workflowRunId")
        REFERENCES "WorkflowRun"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "WorkflowRunStep_workflowRunId_idx" ON "WorkflowRunStep"("workflowRunId");
CREATE INDEX IF NOT EXISTS "WorkflowRun_workflowId_createdAt_idx" ON "WorkflowRun"("workflowId", "createdAt");

COMMIT;
