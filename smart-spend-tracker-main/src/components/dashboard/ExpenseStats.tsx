import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown, TrendingUp, Wallet, Calendar } from "lucide-react";

export const ExpenseStats = () => {
  const [stats, setStats] = useState({
    thisMonth: 0,
    lastMonth: 0,
    total: 0,
    count: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const now = new Date();
    const firstDayThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const { data: thisMonthData } = await supabase
      .from("expenses")
      .select("amount")
      .gte("date", firstDayThisMonth.toISOString().split("T")[0]);

    const { data: lastMonthData } = await supabase
      .from("expenses")
      .select("amount")
      .gte("date", firstDayLastMonth.toISOString().split("T")[0])
      .lte("date", lastDayLastMonth.toISOString().split("T")[0]);

    const { data: allExpenses } = await supabase
      .from("expenses")
      .select("amount");

    const thisMonth = thisMonthData?.reduce((sum, exp) => sum + Number(exp.amount), 0) || 0;
    const lastMonth = lastMonthData?.reduce((sum, exp) => sum + Number(exp.amount), 0) || 0;
    const total = allExpenses?.reduce((sum, exp) => sum + Number(exp.amount), 0) || 0;

    setStats({
      thisMonth,
      lastMonth,
      total,
      count: allExpenses?.length || 0,
    });
  };

  const percentChange = stats.lastMonth
    ? ((stats.thisMonth - stats.lastMonth) / stats.lastMonth) * 100
    : 0;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">This Month</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.thisMonth.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
            {percentChange > 0 ? (
              <>
                <TrendingUp className="h-3 w-3 text-destructive" />
                <span className="text-destructive">+{percentChange.toFixed(1)}%</span>
              </>
            ) : (
              <>
                <TrendingDown className="h-3 w-3 text-success" />
                <span className="text-success">{percentChange.toFixed(1)}%</span>
              </>
            )}
            {" "}from last month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Last Month</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.lastMonth.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground mt-1">Previous period</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.total.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground mt-1">All time</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Transactions</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.count}</div>
          <p className="text-xs text-muted-foreground mt-1">Total count</p>
        </CardContent>
      </Card>
    </div>
  );
};
