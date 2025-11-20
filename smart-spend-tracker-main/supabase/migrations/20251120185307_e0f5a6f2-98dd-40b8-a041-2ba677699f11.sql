-- Create income_categories table
CREATE TABLE public.income_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.income_categories ENABLE ROW LEVEL SECURITY;

-- Create policies for income_categories
CREATE POLICY "Users can view their own income categories" 
ON public.income_categories 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own income categories" 
ON public.income_categories 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own income categories" 
ON public.income_categories 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own income categories" 
ON public.income_categories 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create income table
CREATE TABLE public.income (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  category_id UUID REFERENCES public.income_categories(id),
  amount NUMERIC NOT NULL,
  description TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.income ENABLE ROW LEVEL SECURITY;

-- Create policies for income
CREATE POLICY "Users can view their own income" 
ON public.income 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own income" 
ON public.income 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own income" 
ON public.income 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own income" 
ON public.income 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates on income
CREATE TRIGGER update_income_updated_at
BEFORE UPDATE ON public.income
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to create default income categories
CREATE OR REPLACE FUNCTION public.create_default_income_categories()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.income_categories (user_id, name, color, icon) VALUES
    (NEW.id, 'Salary', '#10b981', 'briefcase'),
    (NEW.id, 'Freelance', '#3b82f6', 'code'),
    (NEW.id, 'Investment', '#8b5cf6', 'trending-up'),
    (NEW.id, 'Business', '#f59e0b', 'store'),
    (NEW.id, 'Gift', '#ec4899', 'gift'),
    (NEW.id, 'Other', '#6b7280', 'more-horizontal');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger to automatically create default income categories for new users
CREATE TRIGGER create_default_income_categories_trigger
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.create_default_income_categories();

-- Enable realtime for income and income_categories
ALTER PUBLICATION supabase_realtime ADD TABLE public.income;
ALTER PUBLICATION supabase_realtime ADD TABLE public.income_categories;