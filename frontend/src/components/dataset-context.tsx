import { useMemo, useState, type ReactNode } from "react"

import { DatasetContext } from "@/components/dataset-state"

export function DatasetProvider({ children }: { children: ReactNode }) {
  const [datasetId, setDatasetIdState] = useState<number | null>(() => {
    const stored = localStorage.getItem("insightboard-dataset-id")
    return stored ? Number(stored) : null
  })

  const value = useMemo(
    () => ({
      datasetId,
      setDatasetId: (nextDatasetId: number | null) => {
        setDatasetIdState(nextDatasetId)
        if (nextDatasetId) {
          localStorage.setItem("insightboard-dataset-id", String(nextDatasetId))
        } else {
          localStorage.removeItem("insightboard-dataset-id")
        }
      },
    }),
    [datasetId],
  )

  return <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>
}
