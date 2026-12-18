import { useQuery } from "@tanstack/react-query";
import { getSubjects } from "../api/adminContentApi";

export function useSubjects(examId) {
  return useQuery({
    queryKey: ["subjects", examId],
    queryFn: () => getSubjects(examId),
    enabled: Boolean(examId),
    staleTime: 5 * 60 * 1000,
    select: (subjects) =>
      [...subjects].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  });
}
