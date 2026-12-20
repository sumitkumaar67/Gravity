import { useQuery } from "@tanstack/react-query";
import { getNotices } from "../api/noticeApi";

export function useNotices(limit = 5) {
  return useQuery({
    queryKey: ["publicNotices"],
    queryFn: () => getNotices(limit),
    staleTime: 60 * 1000,
  });
}
