export interface Paging {
  page: number;
  limit: number;
  skip: number;
  paginated: boolean;
}

export function parsePaging(query: { page?: unknown; limit?: unknown }): Paging {
  const hasPage = query.page !== undefined && query.page !== '';
  const hasLimit = query.limit !== undefined && query.limit !== '';
  if (!hasPage && !hasLimit) {
    return { page: 1, limit: 0, skip: 0, paginated: false };
  }
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(1000, Math.max(1, Number(query.limit) || 20));
  return { page, limit, skip: (page - 1) * limit, paginated: true };
}

export function pageMeta(total: number, paging: Paging) {
  if (!paging.paginated) {
    return { page: 1, limit: total, total, totalPages: 1 };
  }
  return {
    page: paging.page,
    limit: paging.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / paging.limit)),
  };
}
