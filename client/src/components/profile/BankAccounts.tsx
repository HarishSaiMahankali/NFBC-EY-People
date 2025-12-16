import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2, Building2 } from "lucide-react";
import { useLoan } from "@/context/LoanContext";
import type { BankAccount, InsertBankAccount } from "@shared/schema";

export function BankAccounts() {
    const { user } = useLoan();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);

    const { data: accounts, isLoading } = useQuery<BankAccount[]>({
        queryKey: ["bank-accounts", user?.id],
        queryFn: async () => {
            if (!user?.id) return [];
            const res = await fetch(`/api/users/${user.id}/bank-accounts`);
            if (!res.ok) throw new Error("Failed to fetch accounts");
            return res.json();
        },
        enabled: !!user?.id,
    });

    const createAccountMutation = useMutation({
        mutationFn: async (data: InsertBankAccount) => {
            const res = await fetch("/api/bank-accounts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to create account");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bank-accounts", user?.id] });
            setIsOpen(false);
            toast({ title: "Account added", description: "Your bank account has been successfully linked." });
        },
        onError: (error) => {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        },
    });

    const deleteAccountMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await fetch(`/api/bank-accounts/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Failed to delete account");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["bank-accounts", user?.id] });
            toast({ title: "Account removed", description: "The bank account has been unlinked." });
        },
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user?.id) return;

        const formData = new FormData(e.currentTarget);
        const data: InsertBankAccount = {
            userId: user.id,
            bankName: formData.get("bankName") as string,
            accountNumber: formData.get("accountNumber") as string,
            ifscCode: formData.get("ifscCode") as string,
            branchName: formData.get("branchName") as string,
            location: formData.get("location") as string,
        };

        createAccountMutation.mutate(data);
    };

    return (
        <Card className="md:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>My Bank Accounts</CardTitle>
                    <CardDescription>Manage your linked bank accounts</CardDescription>
                </div>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" className="gap-2">
                            <Plus className="h-4 w-4" /> Add Account
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Link Bank Account</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="bankName">Bank Name</Label>
                                <Input id="bankName" name="bankName" placeholder="e.g. HDFC Bank" required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="accountNumber">Account Number</Label>
                                    <Input id="accountNumber" name="accountNumber" placeholder="XXXXXXXX1234" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="ifscCode">IFSC Code</Label>
                                    <Input id="ifscCode" name="ifscCode" placeholder="HDFC0001234" required />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="branchName">Branch Name</Label>
                                    <Input id="branchName" name="branchName" placeholder="Koramangala" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="location">Location</Label>
                                    <Input id="location" name="location" placeholder="Bangalore" required />
                                </div>
                            </div>
                            <Button type="submit" className="w-full" disabled={createAccountMutation.isPending}>
                                {createAccountMutation.isPending ? "Adding..." : "Add Bank Account"}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="text-center py-4">Loading accounts...</div>
                ) : accounts?.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <Building2 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No bank accounts linked yet.</p>
                    </div>
                ) : (
                    <div className="border rounded-md">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Bank Name</TableHead>
                                    <TableHead>Account No.</TableHead>
                                    <TableHead>IFSC</TableHead>
                                    <TableHead>Branch / Location</TableHead>
                                    <TableHead></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {accounts?.map((account) => (
                                    <TableRow key={account.id}>
                                        <TableCell className="font-medium">{account.bankName}</TableCell>
                                        <TableCell>{account.accountNumber}</TableCell>
                                        <TableCell>{account.ifscCode}</TableCell>
                                        <TableCell>
                                            {account.branchName}, {account.location}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive hover:text-destructive/90"
                                                onClick={() => deleteAccountMutation.mutate(account.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
