import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { RaiseScheduledInvoiceInput, ScheduledInvoice, ScheduledInvoiceInput } from "@shared/types";

export function useBillingSchedule(status: "planned" | "all" = "planned") {
  return useQuery({
    queryKey: ["billing-schedule", status],
    queryFn: async () => {
      const res = await api.get<{ success: true; data: ScheduledInvoice[] }>("/billing-schedule", { params: { status } });
      return res.data.data;
    },
  });
}

function useScheduleMutation<TInput>(run: (input: TInput) => Promise<unknown>, success: string, failure: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: run,
    onSuccess: () => {
      for (const key of ["billing-schedule", "invoices", "clients", "dashboard", "overdue", "upcoming-dues"]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
      toast({ title: success });
    },
    onError: (error) => toast({ variant: "destructive", title: failure, description: getErrorMessage(error) }),
  });
}

export function useCreateScheduleEntry() {
  return useScheduleMutation(
    (input: ScheduledInvoiceInput) => api.post("/billing-schedule", input),
    "Added to the billing schedule",
    "Unable to add to the schedule"
  );
}

export function useDeleteScheduleEntry() {
  return useScheduleMutation((id: string) => api.delete(`/billing-schedule/${id}`), "Removed from the schedule", "Unable to remove");
}

export function useRaiseScheduleEntry() {
  return useScheduleMutation(
    ({ id, ...input }: RaiseScheduledInvoiceInput & { id: string }) => api.post(`/billing-schedule/${id}/raise`, input),
    "Invoice raised",
    "Unable to raise the invoice"
  );
}
