import { format, isValid, parseISO } from "date-fns";
import { useQueryState } from "nuqs";
import { useCallback } from "react";
import type { SearchFilters } from "@/types/github";

function parseDate(value: string) {
  const date = parseISO(value);
  return isValid(date) ? date : null;
}

const DEFAULT_FILTERS: SearchFilters = {
  languages: [],
  dateRange: { from: null, to: null },
  sortBy: "created",
  sortOrder: "desc",
  page: 1,
  perPage: 30,
};

const KEYS = {
  languages: "l",
  dateRange: "d",
  sortBy: "s",
  sortOrder: "o",
  page: "p",
  perPage: "pp",
};

export const serializeFilters = (filters: SearchFilters): string => {
  const parts: string[] = [];

  if (filters.languages.length > 0) {
    parts.push(`${KEYS.languages}:${filters.languages.map(encodeURIComponent).join(",")}`);
  }

  const fromDate = filters.dateRange.from ? format(filters.dateRange.from, "yyyy-MM-dd") : "";
  const toDate = filters.dateRange.to ? format(filters.dateRange.to, "yyyy-MM-dd") : "";
  if (fromDate || toDate) {
    parts.push(`${KEYS.dateRange}:${fromDate},${toDate}`);
  }

  if (filters.sortBy !== "created") {
    parts.push(`${KEYS.sortBy}:${filters.sortBy}`);
  }

  if (filters.sortOrder !== "desc") {
    parts.push(`${KEYS.sortOrder}:${filters.sortOrder}`);
  }

  if (filters.page !== 1) {
    parts.push(`${KEYS.page}:${filters.page}`);
  }

  if (filters.perPage !== 30) {
    parts.push(`${KEYS.perPage}:${filters.perPage}`);
  }

  return parts.join("+");
};

export const parseFilters = (value: string): SearchFilters => {
  if (!value) return DEFAULT_FILTERS;

  const filters = { ...DEFAULT_FILTERS };
  const parts = value.split("+");

  for (const part of parts) {
    const [key, value] = part.split(":");
    if (!value) continue;

    switch (key) {
      case KEYS.languages: {
        filters.languages = value.split(",").filter(Boolean).map((language) => {
          try {
            return decodeURIComponent(language);
          } catch {
            return language;
          }
        });
        break;
      }
      case KEYS.dateRange: {
        const [from, to] = value.split(",");
        filters.dateRange = {
          from: from ? parseDate(from) : null,
          to: to ? parseDate(to) : null,
        };
        break;
      }
      case KEYS.sortBy: {
        filters.sortBy = value as SearchFilters["sortBy"];
        break;
      }
      case KEYS.sortOrder: {
        filters.sortOrder = value as SearchFilters["sortOrder"];
        break;
      }
      case KEYS.page: {
        filters.page = parseInt(value, 10);
        break;
      }
      case "pp": {
        filters.perPage = parseInt(value, 10);
        break;
      }
    }
  }

  return filters;
};

export function useSearchFilters() {
  const [filters, setFilters] = useQueryState<SearchFilters>("filters", {
    defaultValue: DEFAULT_FILTERS,
    parse: parseFilters,
    serialize: serializeFilters,
  });

  const updateFilters = useCallback(
    (newFilters: Partial<SearchFilters>) => {
      setFilters((prev) => ({
        ...prev,
        ...newFilters,
      }));
    },
    [setFilters]
  );

  return { filters, updateFilters, setFilters };
}
