import { useQuery } from "@tanstack/react-query";
import { getMentors, getPublicMentors } from "../api/studentMentorApi";

export function useMentors(isAuthenticated = false) {
  return useQuery({
    queryKey: ["mentors", isAuthenticated ? "auth" : "public"],
    queryFn: isAuthenticated ? getMentors : getPublicMentors,
    staleTime: 2 * 60 * 1000,
  });
}
