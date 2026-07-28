export function downloadCsv<T extends object>(filename: string, rows: T[]) {
  if (!rows.length) return
  const headers = Object.keys(rows[0] as Record<string, unknown>)
  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((header) => JSON.stringify((row as Record<string, unknown>)[header] ?? ""))
        .join(","),
    ),
  ].join("\n")
  downloadBlob(filename, csv, "text/csv;charset=utf-8")
}

export function printPdf(title: string) {
  document.title = title
  window.print()
}

export function exportChartAsPng(containerId: string, filename: string) {
  const container = document.getElementById(containerId)
  const svg = container?.querySelector("svg")
  if (!svg) return

  const serializedSvg = new XMLSerializer().serializeToString(svg)
  const svgBlob = new Blob([serializedSvg], { type: "image/svg+xml;charset=utf-8" })
  const url = URL.createObjectURL(svgBlob)
  const image = new Image()

  image.onload = () => {
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(svg.clientWidth, 900)
    canvas.height = Math.max(svg.clientHeight, 520)
    const context = canvas.getContext("2d")
    if (!context) return
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    URL.revokeObjectURL(url)
    canvas.toBlob((blob) => {
      if (!blob) return
      const pngUrl = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = pngUrl
      link.download = filename
      link.click()
      URL.revokeObjectURL(pngUrl)
    }, "image/png")
  }

  image.src = url
}

export function downloadBlob(filename: string, content: BlobPart, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
