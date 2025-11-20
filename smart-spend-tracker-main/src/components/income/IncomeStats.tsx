import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, Calendar } from "lucide-react";

export const IncomeStats = () => {
  const [stats, setStats] = useState({
    total: 0,
    thisMonth: 0,
    lastMonth: 0,
  });

  useEffect(() => {
    fetchStats();

    const channel = supabase
      .channel("income-stats-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "income",
        },
        () => {
          fetchStats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchStats = async () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const { data: allIncome } = await supabase.from("income").select("amount");
    const { data: thisMonthIncome } = await supabase
      .from("income")
      .select("amount")
      .gte("date", startOfMonth.toISOString().split("T")[0]);
    const { data: lastMonthIncome } = await supabase
      .from("income")
      .select("amount")
      .gte("date", startOfLastMonth.toISOString().split("T")[0])
      .lte("date", endOfLastMonth.toISOString().split("T")[0]);

    setStats({
      total: allIncome?.reduce((sum, inc) => sum + Number(inc.amount), 0) || 0,
      thisMonth: thisMonthIncome?.reduce((sum, inc) => sum + Number(inc.amount), 0) || 0,
      lastMonth: lastMonthIncome?.reduce((sum, inc) => sum + Number(inc.amount), 0) || 0,
    });
  };

  const percentageChange =
    stats.lastMonth > 0 ? ((stats.thisMonth - stats.lastMonth) / stats.lastMonth) * 100 : 0;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Income</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.total.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">All time income</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">This Month</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.thisMonth.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">Current month income</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Growth</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {percentageChange > 0 ? "+" : ""}
            {percentageChange.toFixed(1)}%
          </div>
          <p className="text-xs text-muted-foreground">vs last month</p>
        </CardContent>
      </Card>
    </div>
  );
};
