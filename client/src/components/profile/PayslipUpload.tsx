
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, FileText } from "lucide-react";
import { toast } from "sonner";
import { useLoan } from "@/context/LoanContext";

interface Document {
    id: string;
    type: string;
    originalName: string;
    createdAt: string;
    filePath: string;
}

export function PayslipUpload() {
    const { user } = useLoan();
    const [file, setFile] = useState<File | null>(null);
    const queryClient = useQueryClient();

    // Fetch documents
    const { data: documents, isLoading } = useQuery<Document[]>({
        queryKey: ["/api/users", user?.id, "documents"],
        queryFn: async () => {
            const res = await fetch(`/api/users/${user?.id}/documents`);
            if (!res.ok) throw new Error("Failed to fetch documents");
            return res.json();
        },
        enabled: !!user?.id,
    });

    // Upload mutation
    const uploadMutation = useMutation({
        mutationFn: async (fileToUpload: File) => {
            const formData = new FormData();
            formData.append("file", fileToUpload);

            const res = await fetch(`/api/users/${user?.id}/documents`, {
                method: "POST",
                body: formData,
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || "Upload failed");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "documents"] });
            toast.success("Payslip uploaded successfully");
            setFile(null);
            // Reset input manually if needed, or controlled input
            const input = document.getElementById("payslip-upload") as HTMLInputElement;
            if (input) input.value = "";
        },
        onError: (error) => {
            toast.error(error.message);
        },
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = () => {
        if (!file) return;
        uploadMutation.mutate(file);
    };

    if (!user) return null;

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Income Verification</CardTitle>
                <CardDescription>Upload your payslips (PDF or Image) to verify your income.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="payslip-upload">Payslip Document</Label>
                    <div className="flex gap-2">
                        <Input
                            id="payslip-upload"
                            type="file"
                            accept=".pdf,image/*"
                            onChange={handleFileChange}
                            disabled={uploadMutation.isPending}
                        />
                        <Button
                            onClick={handleUpload}
                            disabled={!file || uploadMutation.isPending}
                        >
                            {uploadMutation.isPending ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Upload className="mr-2 h-4 w-4" />
                            )}
                            Upload
                        </Button>
                    </div>
                </div>

                <div className="mt-6">
                    <h3 className="text-sm font-medium mb-3">Uploaded Documents</h3>
                    {isLoading ? (
                        <div className="flex justify-center p-4">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : documents && documents.length > 0 ? (
                        <div className="space-y-2">
                            {documents.map((doc) => (
                                <div key={doc.id} className="flex items-center justify-between p-3 border rounded-md bg-muted/50">
                                    <div className="flex items-center gap-3">
                                        <FileText className="h-5 w-5 text-blue-500" />
                                        <div>
                                            <p className="text-sm font-medium">{doc.originalName}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(doc.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="sm" asChild>
                                        <a href={`/${doc.filePath}`} target="_blank" rel="noopener noreferrer">View</a>
                                    </Button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No documents uploaded yet.</p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
