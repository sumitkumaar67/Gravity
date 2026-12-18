import { useQuery } from "@tanstack/react-query";
import { getMyConnections } from "../api/studentMentorApi";

export function useMyConnections() {
  return useQuery({
    queryKey: ["connections", "me"],
    queryFn: getMyConnections,
    staleTime: 60 * 1000,
  });
}
