import { useQuery } from "@tanstack/react-query";
import { getChapter } from "../api/adminContentApi";

export function useChapter(chapterId) {
  return useQuery({
    queryKey: ["chapter", chapterId],
    queryFn: () => getChapter(chapterId),
    enabled: Boolean(chapterId),
    staleTime: 0,
  });
}
