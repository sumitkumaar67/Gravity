import { useQuery } from "@tanstack/react-query";
import { getAdminNotices } from "../api/adminManageApi";

export function useAdminNotices(limit = 50) {
  return useQuery({
    queryKey: ["adminNotices"],
    queryFn: () => getAdminNotices(limit),
  });
}
