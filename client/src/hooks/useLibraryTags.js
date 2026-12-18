import { useQuery } from "@tanstack/react-query";
import { getLibraryTags } from "../api/libraryApi";

export function useLibraryTags() {
  return useQuery({
    queryKey: ["library", "tags"],
    queryFn: getLibraryTags,
    staleTime: 10 * 60 * 1000,
  });
}
