// A small, observable analog of an ordered compound key. Lower-bound seek
// compares keys only. "examined" counts the data rows visited after the seek.
export function orderedIndex(input, spec) {
  const fields = Object.entries(spec)
  function compare(a, b, keys) {
    for (const [field, direction] of keys) {
      if (a[field] !== b[field]) return (a[field] < b[field] ? -1 : 1) * direction
    }
    return 0
  }
  const sorted = [...input].sort((a, b) => compare(a, b, fields))
  return {
    scan(where, limit = 5) {
      const prefix = []
      for (const pair of fields) {
        if (!Object.hasOwn(where, pair[0])) break
        prefix.push(pair)
      }
      let lo = 0,
        hi = sorted.length
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2)
        if (compare(sorted[mid], where, prefix) < 0) lo = mid + 1
        else hi = mid
      }
      const items = []
      let examined = 0
      for (let i = lo; i < sorted.length && items.length < limit; i++) {
        const record = sorted[i]
        if (compare(record, where, prefix) !== 0) break
        examined++
        if (Object.entries(where).every(([field, value]) => record[field] === value)) items.push(record)
      }
      return { items, examined }
    },
  }
}
