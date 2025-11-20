import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Wallet, TrendingDown, PieChart, BarChart3 } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5">
      <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <Wallet className="h-6 w-6" />
            <h1 className="text-xl font-bold">ExpenseTracker</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate("/auth")}>
              Sign In
            </Button>
            <Button onClick={() => navigate("/auth")}>
              Get Started
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Smart Expense Tracking
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Take control of your finances with intelligent expense tracking, 
              visual insights, and budget management.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Button size="lg" onClick={() => navigate("/auth")}>
              Start Tracking Now
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/auth")}>
              View Demo
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-8 pt-16">
            <div className="space-y-4 p-6 rounded-lg bg-card border">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                <TrendingDown className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold">Track Expenses</h3>
              <p className="text-muted-foreground">
                Easily add and categorize all your expenses in one place
              </p>
            </div>

            <div className="space-y-4 p-6 rounded-lg bg-card border">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center text-accent">
                <PieChart className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold">Visual Insights</h3>
              <p className="text-muted-foreground">
                Understand spending patterns with beautiful charts and graphs
              </p>
            </div>

            <div className="space-y-4 p-6 rounded-lg bg-card border">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold">Budget Management</h3>
              <p className="text-muted-foreground">
                Set budgets and get alerts when you're approaching limits
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t mt-24 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2024 ExpenseTracker. Built with Lovable Cloud.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
