import type { Registry } from "@solid-ui/registry/schema"

export const blocks: Registry["items"] = [
  {
    name: "data-grid-pipeline",
    type: "registry:block",
    title: "Pipeline",
    description:
      "A sales pipeline with saved views, filters, 2,000 virtual rows, spreadsheet editing and undo.",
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
