import { useQuery } from "@tanstack/react-query";
import { getChapters } from "../api/adminContentApi";

export function useChapters(subjectId) {
  return useQuery({
    queryKey: ["chapters", subjectId],
    queryFn: () => getChapters(subjectId),
    enabled: Boolean(subjectId),
    staleTime: 5 * 60 * 1000,
    select: (chapters) =>
      [...chapters].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  });
}
