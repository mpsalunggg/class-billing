import { useSearchParams } from "react-router"

/**
 * The current page of a paginated list, kept in the URL as `?page=N` next to
 * any other filters. Page 1 is left out of the URL.
 */
export function usePageParam() {
  const [params, setParams] = useSearchParams()
  const parsed = Number(params.get("page"))
  const page = Number.isInteger(parsed) && parsed > 1 ? parsed : 1

  const withPage = (next: number) => {
    const copy = new URLSearchParams(params)
    if (next > 1) copy.set("page", String(next))
    else copy.delete("page")
    return copy
  }

  return {
    page,
    setPage: (next: number) => setParams(withPage(next)),
    hrefFor: (next: number) => {
      const query = withPage(next).toString()
      return query ? `?${query}` : "?"
    },
  }
}
