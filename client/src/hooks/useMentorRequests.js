import { useQuery } from "@tanstack/react-query";
import { getMentorRequests } from "../api/mentorApi";

export function useMentorRequests() {
  return useQuery({
    queryKey: ["mentorRequests"],
    queryFn: getMentorRequests,
    staleTime: 30 * 1000,
  });
}
