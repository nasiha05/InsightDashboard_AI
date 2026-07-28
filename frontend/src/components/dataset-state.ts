import { createContext } from "react"

export interface DatasetContextValue {
  datasetId: number | null
  setDatasetId: (datasetId: number | null) => void
}

export const DatasetContext = createContext<DatasetContextValue | null>(null)
