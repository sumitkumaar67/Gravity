import { useQuery } from "@tanstack/react-query";
import { getAdminLibraryItems } from "../api/adminManageApi";

export function useAdminLibraryItems(limit = 50) {
  return useQuery({
    queryKey: ["adminLibraryItems"],
    queryFn: () => getAdminLibraryItems(limit),
  });
}
