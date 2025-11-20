import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

interface BudgetAlert {
  category_name: string;
  budget_amount: number;
  spent_amount: number;
  percentage: number;
}

export const BudgetAlerts = () => {
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);

  useEffect(() => {
    fetchBudgetAlerts();

    const channel = supabase
      .channel("budget-alerts-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "expenses",
        },
        () => {
          fetchBudgetAlerts();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "budgets",
        },
        () => {
          fetchBudgetAlerts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchBudgetAlerts = async () => {
    const currentMonth = new Date().toISOString().slice(0, 7) + "-01";

    const { data: budgets } = await supabase
      .from("budgets")
      .select("amount, category_id, categories(name)")
      .eq("month", currentMonth);

    if (!budgets) return;

    const alertsData: BudgetAlert[] = [];

    for (const budget of budgets) {
      if (!budget.category_id) continue;

      const startOfMonth = new Date(currentMonth);
      const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0);

      const { data: expenses } = await supabase
        .from("expenses")
        .select("amount")
        .eq("category_id", budget.category_id)
        .gte("date", startOfMonth.toISOString().split("T")[0])
        .lte("date", endOfMonth.toISOString().split("T")[0]);

      const totalSpent = expenses?.reduce((sum, exp) => sum + Number(exp.amount), 0) || 0;
      const percentage = (totalSpent / Number(budget.amount)) * 100;

      if (percentage >= 80) {
        alertsData.push({
          category_name: (budget.categories as any)?.name || "Unknown",
          budget_amount: Number(budget.amount),
          spent_amount: totalSpent,
          percentage: Math.round(percentage),
        });
      }
    }

    setAlerts(alertsData.sort((a, b) => b.percentage - a.percentage));
  };

  if (alerts.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Budget Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.map((alert, index) => (
          <Alert key={index} variant={alert.percentage >= 100 ? "destructive" : "default"}>
            <AlertDescription>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-medium">
                  <span>{alert.category_name}</span>
                  <span className="text-destructive">{alert.percentage}%</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  ${alert.spent_amount.toFixed(2)} of ${alert.budget_amount.toFixed(2)} spent
                </div>
                {alert.percentage >= 100 && (
                  <div className="text-sm font-medium text-destructive">
                    Budget exceeded by ${(alert.spent_amount - alert.budget_amount).toFixed(2)}
                  </div>
                )}
              </div>
            </AlertDescription>
          </Alert>
        ))}
      </CardContent>
    </Card>
  );
};
