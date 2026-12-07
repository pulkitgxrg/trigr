BEGIN;

DELETE FROM "WorkflowRunStep" s
USING "WorkflowRunStep" keep
WHERE s."workflowRunId" = keep."workflowRunId"
  AND s."stage" = keep."stage"
  AND (s."createdAt", s."id") > (keep."createdAt", keep."id");

DROP INDEX IF EXISTS "WorkflowRunStep_workflowRunId_idx";
CREATE UNIQUE INDEX IF NOT EXISTS "WorkflowRunStep_workflowRunId_stage_key" ON "WorkflowRunStep"("workflowRunId", "stage");

DROP INDEX IF EXISTS "WorkflowRunOutbox_workflowRunId_key";
ALTER TABLE "WorkflowRunOutbox" ADD COLUMN IF NOT EXISTS "stage" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "WorkflowRunOutbox" ADD COLUMN IF NOT EXISTS "attempt" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "WorkflowRunOutbox" ADD COLUMN IF NOT EXISTS "availableAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
CREATE INDEX IF NOT EXISTS "WorkflowRunOutbox_workflowRunId_idx" ON "WorkflowRunOutbox"("workflowRunId");
CREATE INDEX IF NOT EXISTS "WorkflowRunOutbox_availableAt_idx" ON "WorkflowRunOutbox"("availableAt");

COMMIT;
