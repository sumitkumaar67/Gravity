import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getLibraryItems } from "../api/libraryApi";

export function useLibraryItems({ tag = "", q = "", page = 1, limit = 10 }) {
  return useQuery({
    queryKey: ["library", "items", { tag, q, page }],
    queryFn: () => getLibraryItems({ tag, search: q, page, limit }),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
  });
}
