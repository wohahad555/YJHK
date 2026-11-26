export interface PaginationQuery {
  page?: number | string;
  pageSize?: number | string;
}

export interface PaginationResult {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
}

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 50;

export function getPagination(query: PaginationQuery = {}): PaginationResult {
  let page = Number(query.page) || DEFAULT_PAGE;
  let pageSize = Number(query.pageSize) || DEFAULT_PAGE_SIZE;

  if (page < 1) page = DEFAULT_PAGE;
  if (pageSize < 1) pageSize = DEFAULT_PAGE_SIZE;
  if (pageSize > MAX_PAGE_SIZE) pageSize = MAX_PAGE_SIZE;

  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
    take: pageSize,
  };
}

export function paginatedResponse<T>(
  list: T[],
  total: number,
  page: number,
  pageSize: number,
) {
  return { list, total, page, pageSize };
}
