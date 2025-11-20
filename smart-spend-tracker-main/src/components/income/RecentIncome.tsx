import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { EditIncomeDialog } from "./EditIncomeDialog";

interface Income {
  id: string;
  amount: number;
  description: string;
  date: string;
  category_id: string | null;
  income_categories: {
    name: string;
    color: string;
  } | null;
}

export const RecentIncome = () => {
  const [income, setIncome] = useState<Income[]>([]);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchIncome();

    const channel = supabase
      .channel("income-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "income",
        },
        () => {
          fetchIncome();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchIncome = async () => {
    const { data } = await supabase
      .from("income")
      .select("id, amount, description, date, category_id, income_categories(name, color)")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(10);

    setIncome(data || []);
  };

  const deleteIncome = async (id: string) => {
    const { error } = await supabase.from("income").delete().eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete income",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Deleted",
        description: "Income deleted successfully",
      });
    }
  };

  const handleEdit = (inc: Income) => {
    setEditingIncome(inc);
    setShowEditDialog(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Recent Income</CardTitle>
          <CardDescription>Your latest income transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {income.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No income yet. Add your first income to get started!
              </p>
            ) : (
              income.map((inc) => (
                <div
                  key={inc.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/5 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{inc.description}</p>
                      {inc.income_categories && (
                        <Badge
                          variant="secondary"
                          style={{
                            backgroundColor: `${inc.income_categories.color}20`,
                            color: inc.income_categories.color,
                          }}
                        >
                          {inc.income_categories.name}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(inc.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-lg font-bold text-primary">
                      +${Number(inc.amount).toFixed(2)}
                    </p>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(inc)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteIncome(inc.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <EditIncomeDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        income={editingIncome}
      />
    </>
  );
};
