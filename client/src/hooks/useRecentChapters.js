import { useQuery } from "@tanstack/react-query";
import { getRecentChapters } from "../api/recentApi";

// Keep staleTime at 0 so navigating back from a chapter refreshes recent learning immediately.
export function useRecentChapters(limit = 5) {
  return useQuery({
    queryKey: ["recentChapters"],
    queryFn: () => getRecentChapters(limit),
    staleTime: 0,
  });
}
