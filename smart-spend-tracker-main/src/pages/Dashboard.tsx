import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Wallet, LogOut, Plus } from "lucide-react";
import { ExpenseStats } from "@/components/dashboard/ExpenseStats";
import { ExpenseChart } from "@/components/dashboard/ExpenseChart";
import { RecentExpenses } from "@/components/dashboard/RecentExpenses";
import { AddExpenseDialog } from "@/components/dashboard/AddExpenseDialog";
import { BudgetAlerts } from "@/components/dashboard/BudgetAlerts";

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
      } else {
        navigate("/auth");
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Signed out",
      description: "You've been successfully signed out.",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5">
      <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-primary">
              <Wallet className="h-6 w-6" />
              <h1 className="text-xl font-bold">ExpenseTracker</h1>
            </div>
            <nav className="flex gap-4">
              <Button variant="ghost" className="text-primary">
                Expenses
              </Button>
              <Button variant="ghost" onClick={() => navigate("/income")}>
                Income
              </Button>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold">Dashboard</h2>
            <p className="text-muted-foreground">Track and manage your expenses</p>
          </div>
          <Button onClick={() => setShowAddExpense(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Button>
        </div>

        <div className="space-y-8">
          <ExpenseStats />
          <BudgetAlerts />
          <ExpenseChart />
          <RecentExpenses />
        </div>
      </main>

      <AddExpenseDialog 
        open={showAddExpense} 
        onOpenChange={setShowAddExpense} 
      />
    </div>
  );
};

export default Dashboard;
