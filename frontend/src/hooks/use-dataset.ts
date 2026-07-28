import { useContext } from "react"

import { DatasetContext } from "@/components/dataset-state"

export function useDataset() {
  const context = useContext(DatasetContext)
  if (!context) {
    throw new Error("useDataset must be used within DatasetProvider")
  }
  return context
}
