import { useQuery } from "@tanstack/react-query";
import { getApprovedMentors, getPendingMentors } from "../api/adminManageApi";

export function usePendingMentors() {
  return useQuery({
    queryKey: ["adminMentors", "pending"],
    queryFn: getPendingMentors,
  });
}

export function useApprovedMentors() {
  return useQuery({
    queryKey: ["adminMentors", "approved"],
    queryFn: getApprovedMentors,
  });
}
