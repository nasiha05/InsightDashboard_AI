import { useQuery } from "@tanstack/react-query"

import { useDataset } from "@/hooks/use-dataset"
import { api } from "@/services/api"

export function useAnalysis() {
  const { datasetId } = useDataset()

  const datasets = useQuery({
    queryKey: ["datasets"],
    queryFn: api.datasets,
  })

  const activeDatasetId = datasetId ?? datasets.data?.[0]?.id ?? null

  const dataset = useQuery({
    queryKey: ["dataset", activeDatasetId],
    queryFn: () => api.dataset(activeDatasetId),
    enabled: Boolean(activeDatasetId),
    retry: false,
  })

  const statistics = useQuery({
    queryKey: ["statistics", activeDatasetId],
    queryFn: () => api.statistics(activeDatasetId),
    enabled: Boolean(activeDatasetId),
    retry: false,
  })

  const charts = useQuery({
    queryKey: ["charts", activeDatasetId],
    queryFn: () => api.charts(activeDatasetId),
    enabled: Boolean(activeDatasetId),
    retry: false,
  })

  const insights = useQuery({
    queryKey: ["insights", activeDatasetId],
    queryFn: () => api.insights(activeDatasetId),
    enabled: Boolean(activeDatasetId),
    retry: false,
  })

  return {
    activeDatasetId,
    datasets,
    dataset,
    statistics,
    charts,
    insights,
    hasDataset: Boolean(activeDatasetId),
  }
}
