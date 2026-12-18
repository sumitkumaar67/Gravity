import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "../api/studentMentorApi";

export function useMyProfile() {
  return useQuery({
    queryKey: ["studentProfile", "me"],
    queryFn: getMyProfile,
    staleTime: 5 * 60 * 1000,
  });
}
