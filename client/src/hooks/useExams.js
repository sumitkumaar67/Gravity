import { useQuery } from "@tanstack/react-query";
import { getExams } from "../api/adminContentApi";

export function useExams() {
  return useQuery({
    queryKey: ["exams"],
    queryFn: getExams,
    staleTime: 5 * 60 * 1000,
    select: (exams) =>
      [...exams].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  });
}
