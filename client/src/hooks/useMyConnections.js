import { useQuery } from "@tanstack/react-query";
import { getMyConnections } from "../api/studentMentorApi";

export function useMyConnections(enabled = true) {
  return useQuery({
    queryKey: ["connections", "me"],
    queryFn: getMyConnections,
    enabled: Boolean(enabled),
    staleTime: 60 * 1000,
  });
}
