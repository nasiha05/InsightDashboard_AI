import type {
  ChartRecommendation,
  DatasetProfile,
  DatasetRecord,
  InsightsResponse,
  StatisticsResponse,
} from "@/types/analytics"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000"

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`)
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.detail ?? "Request failed")
  }
  return response.json() as Promise<T>
}

function withDataset(path: string, datasetId: number | null) {
  return datasetId ? `${path}?dataset_id=${datasetId}` : path
}

export function uploadDataset(
  file: File,
  onProgress: (progress: number) => void,
) {
  const formData = new FormData()
  formData.append("file", file)

  return new Promise<DatasetProfile>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open("POST", `${API_BASE_URL}/upload`)

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        resolve(JSON.parse(request.responseText) as DatasetProfile)
        return
      }

      try {
        reject(new Error(JSON.parse(request.responseText).detail))
      } catch {
        reject(new Error("Upload failed"))
      }
    }

    request.onerror = () => reject(new Error("Unable to reach the backend API"))
    request.send(formData)
  })
}

export const api = {
  datasets: () => request<DatasetRecord[]>("/datasets"),
  dataset: (datasetId: number | null) =>
    request<DatasetProfile>(withDataset("/dataset", datasetId)),
  statistics: (datasetId: number | null) =>
    request<StatisticsResponse>(withDataset("/statistics", datasetId)),
  charts: (datasetId: number | null) =>
    request<ChartRecommendation[]>(withDataset("/charts", datasetId)),
  insights: (datasetId: number | null) =>
    request<InsightsResponse>(withDataset("/insights", datasetId)),
  ask: async (datasetId: number | null, question: string) => {
    const response = await fetch(`${API_BASE_URL}${withDataset("/ask", datasetId)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    })
    if (!response.ok) {
      const error = await response.json().catch(() => null)
      throw new Error(error?.detail ?? "Question failed")
    }
    return response.json() as Promise<{ answer: string }>
  },
}
