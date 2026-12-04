"use client"

import { useParams } from "next/navigation"
import WorkflowEditor from "@/components/editor/WorkflowEditor"

export default function EditWorkflowPage() {
  const { id } = useParams<{ id: string }>()
  return <WorkflowEditor key={id} workflowId={id} />
}
