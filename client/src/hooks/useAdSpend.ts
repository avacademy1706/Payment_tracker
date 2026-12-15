import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { AdSpendInput, AdSpendOverview } from "@shared/types";

export function useAdSpend() {
  return useQuery({
    queryKey: ["ad-spend"],
    queryFn: async () => {
      const res = await api.get<{ success: true; data: AdSpendOverview }>("/ad-spend");
      return res.data.data;
    },
  });
}

export function useCreateAdSpend() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: (input: AdSpendInput) => api.post("/ad-spend", input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ad-spend"] });
      toast({ title: "Ad spend recorded" });
    },
    onError: (error) => toast({ variant: "destructive", title: "Unable to record ad spend", description: getErrorMessage(error) }),
  });
}

export function useDeleteAdSpend() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/ad-spend/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ad-spend"] });
      toast({ title: "Ad spend entry removed" });
    },
    onError: (error) => toast({ variant: "destructive", title: "Unable to remove", description: getErrorMessage(error) }),
  });
}
