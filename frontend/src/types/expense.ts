export type ExpenseCategory = | "transport" | "accommodation" | "food" | "activities" | "other";

export interface Expense{
     id: string;
    trip: string;
    category: ExpenseCategory;
    description: string;
    amount: number | string;
    expense_date: string;
}

export interface ExpenseCreateData{
     trip: string;
    category: ExpenseCategory;
    description: string;
    amount: number;
    expense_date: string;
}

export type ExpenseUpdateData = Partial<Omit<ExpenseCreateData,"trip">>

export interface ExpenseCategorySummary{
    category: ExpenseCategory;
    total: number | string;
}

export interface ExpenseSummary{
    title: string;
    destination: string;
    budget: number | string;
    total_spent: number | string;
    remaining_budget: number | string;
    category_summary: ExpenseCategorySummary[];
}

export interface UpdateExpenseRequest {
    expenseId: string;
    data: ExpenseUpdateData;
}