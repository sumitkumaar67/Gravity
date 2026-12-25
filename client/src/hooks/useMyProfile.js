import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "../api/studentMentorApi";

export function useMyProfile(enabled = true) {
  return useQuery({
    queryKey: ["studentProfile", "me"],
    queryFn: getMyProfile,
    enabled: Boolean(enabled),
    staleTime: 5 * 60 * 1000,
  });
}
