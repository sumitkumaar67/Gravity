import { useQuery } from "@tanstack/react-query";
import { getMentorProfile } from "../api/mentorApi";

export function useMentorProfile() {
  return useQuery({
    queryKey: ["mentorProfile", "me"],
    queryFn: getMentorProfile,
    staleTime: 5 * 60 * 1000,
  });
}
