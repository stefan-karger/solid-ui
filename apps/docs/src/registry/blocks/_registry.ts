import type { Registry } from "@solid-ui/registry/schema"

export const blocks: Registry["items"] = [
  {
    name: "data-grid-pipeline",
    type: "registry:block",
    title: "Pipeline",
    description: "A sales pipeline with filters and an editable data grid.",
    files: [
      {
        path: "blocks/data-grid-pipeline/pipeline.tsx",
        type: "registry:block"
      },
      {
        path: "blocks/data-grid-pipeline/columns.tsx",
        type: "registry:block"
      }
    ]
  }
]
