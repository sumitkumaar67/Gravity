import { useQuery } from "@tanstack/react-query";
import { getMentors } from "../api/studentMentorApi";

export function useMentors() {
  return useQuery({
    queryKey: ["mentors"],
    queryFn: getMentors,
    staleTime: 2 * 60 * 1000,
  });
}
