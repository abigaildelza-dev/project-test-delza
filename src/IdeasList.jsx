import { useEffect, useState } from 'react'
import { getIdeas } from './services/ideasApi'

const pageSizes = [10, 20, 50]
const sortOptions = [
  { label: 'Newest', value: '-published_at' },
  { label: 'Oldest', value: 'published_at' },
]

function readListOptions() {
  const params = new URLSearchParams(window.location.search)
  const page = Number(params.get('page[number]'))
  const pageSize = Number(params.get('page[size]'))
  const sort = params.get('sort')

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: pageSizes.includes(pageSize) ? pageSize : 10,
    sort: sortOptions.some((item) => item.value === sort)
      ? sort
      : '-published_at',
  }
}

function saveListOptions(options) {
  const params = new URLSearchParams(window.location.search)
  params.set('page[number]', String(options.page))
  params.set('page[size]', String(options.pageSize))
  params.set('sort', options.sort)

  window.history.pushState(
    null,
    '',
    `${window.location.pathname}?${params.toString()}${window.location.hash}`,
  )
}

function getPageItems(page, pageCount) {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }

  if (page <= 4) {
    return [1, 2, 3, 4, 5, '...', pageCount]
  }

  if (page >= pageCount - 3) {
    return [
      1,
      '...',
      pageCount - 4,
      pageCount - 3,
      pageCount - 2,
      pageCount - 1,
      pageCount,
    ]
  }

  return [1, '...', page - 1, page, page + 1, '...', pageCount]
}

function formatDate(value) {
  if (!value) {
    return ''
  }

  const date = new Date(value.replace(' ', 'T'))

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
    .format(date)
    .toUpperCase()
}

function PostCard({ post }) {
  const [imageFailed, setImageFailed] = useState(false)
  const imageUrl = post.small_image?.[0]?.url || post.medium_image?.[0]?.url

  return (
    <article className="post-card">
      <div className="post-thumbnail">
        {imageUrl && !imageFailed ? (
          <img
            className="post-image"
            src={imageUrl}
            alt={post.title}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="post-image-placeholder" aria-hidden="true" />
        )}
      </div>
      <div className="post-info">
        <p className="post-date">{formatDate(post.published_at)}</p>
        <h2 className="post-title">{post.title}</h2>
      </div>
    </article>
  )
}

function IdeasList() {
  const [options, setOptions] = useState(readListOptions)
  const [requestNumber, setRequestNumber] = useState(0)
  const [result, setResult] = useState({
    requestKey: '',
    posts: [],
    meta: null,
    error: '',
  })
  const requestKey = `${options.page}-${options.pageSize}-${options.sort}-${requestNumber}`
  const isLoading = result.requestKey !== requestKey

  useEffect(() => {
    function handlePopState() {
      setOptions(readListOptions())
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    getIdeas({ ...options, signal: controller.signal })
      .then((response) => {
        if (!Array.isArray(response.data) || !response.meta) {
          throw new Error('Format respons API Ideas tidak sesuai.')
        }

        setResult({
          requestKey,
          posts: response.data,
          meta: response.meta,
          error: '',
        })
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setResult({
            requestKey,
            posts: [],
            meta: null,
            error: error.message,
          })
        }
      })

    return () => controller.abort()
  }, [options, requestKey])

  function updateOptions(nextOptions) {
    saveListOptions(nextOptions)
    setOptions(nextOptions)
  }

  function changePage(page) {
    updateOptions({ ...options, page })
  }

  function changePageSize(event) {
    updateOptions({
      ...options,
      page: 1,
      pageSize: Number(event.target.value),
    })
  }

  function changeSort(event) {
    updateOptions({
      ...options,
      page: 1,
      sort: event.target.value,
    })
  }

  const pageCount = result.meta?.last_page || 1
  const pageItems = getPageItems(options.page, pageCount)
  const from = result.meta?.from || 0
  const to = result.meta?.to || 0
  const total = result.meta?.total || 0

  return (
    <section className="ideas-listing" aria-label="Daftar Ideas">
      <div className="list-toolbar">
        <p className="list-status" aria-live="polite">
          {isLoading ? 'Loading ideas...' : `Showing ${from} - ${to} of ${total}`}
        </p>

        <div className="list-controls">
          <label className="list-control">
            <span>Show per page:</span>
            <select value={options.pageSize} onChange={changePageSize}>
              {pageSizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>

          <label className="list-control">
            <span>Sort by:</span>
            <select value={options.sort} onChange={changeSort}>
              {sortOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {isLoading ? (
        <p className="list-message" role="status">
          Loading ideas...
        </p>
      ) : result.error ? (
        <div className="list-message list-error" role="alert">
          <p>{result.error}</p>
          <button
            className="retry-button"
            type="button"
            onClick={() => setRequestNumber((number) => number + 1)}
          >
            Try again
          </button>
        </div>
      ) : result.posts.length === 0 ? (
        <p className="list-message">No ideas found.</p>
      ) : (
        <div className="ideas-grid">
          {result.posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {!isLoading && !result.error && pageCount > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <button
            className="page-button"
            type="button"
            aria-label="First page"
            disabled={options.page === 1}
            onClick={() => changePage(1)}
          >
            «
          </button>
          <button
            className="page-button"
            type="button"
            aria-label="Previous page"
            disabled={options.page === 1}
            onClick={() => changePage(options.page - 1)}
          >
            ‹
          </button>

          {pageItems.map((item, index) =>
            item === '...' ? (
              <span className="page-dots" key={`dots-${index}`}>
                ...
              </span>
            ) : (
              <button
                className={`page-button${item === options.page ? ' current' : ''}`}
                type="button"
                key={item}
                aria-label={`Page ${item}`}
                aria-current={item === options.page ? 'page' : undefined}
                onClick={() => changePage(item)}
              >
                {item}
              </button>
            ),
          )}

          <button
            className="page-button"
            type="button"
            aria-label="Next page"
            disabled={options.page === pageCount}
            onClick={() => changePage(options.page + 1)}
          >
            ›
          </button>
          <button
            className="page-button"
            type="button"
            aria-label="Last page"
            disabled={options.page === pageCount}
            onClick={() => changePage(pageCount)}
          >
            »
          </button>
        </nav>
      )}
    </section>
  )
}

export default IdeasList
