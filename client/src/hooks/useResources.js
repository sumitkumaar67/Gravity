import { useQuery } from "@tanstack/react-query";
import { getResources } from "../api/adminContentApi";

export function useResources(chapterId) {
  return useQuery({
    queryKey: ["resources", chapterId],
    queryFn: () => getResources(chapterId),
    enabled: Boolean(chapterId),
    staleTime: 5 * 60 * 1000,
    select: (resources) =>
      [...resources].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  });
}
