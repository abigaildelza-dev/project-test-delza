const ideasApiPath = '/api/ideas'

export async function getIdeas({
  page = 1,
  pageSize = 10,
  sort = '-published_at',
  signal,
} = {}) {
  const params = new URLSearchParams()
  params.set('page[number]', String(page))
  params.set('page[size]', String(pageSize))
  params.append('append[]', 'small_image')
  params.append('append[]', 'medium_image')
  params.set('sort', sort)

  const response = await fetch(`${ideasApiPath}?${params.toString()}`, {
    signal,
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(
      `Gagal mengambil daftar Ideas: ${response.status} ${response.statusText}`,
    )
  }

  return response.json()
}
