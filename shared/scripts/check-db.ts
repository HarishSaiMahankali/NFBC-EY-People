
import { storage } from "../../server/storage";
import { loanApplications } from "../schema";

async function check() {
    console.log("--- Loan Applications ---");
    const loans = await storage.getAllLoanApplications();
    console.log(JSON.stringify(loans, null, 2));

    console.log("\n--- Payments ---");

    if (loans.length > 0) {
        // iterate all unique users
        const userIds = [...new Set(loans.map(l => l.userId))];
        for (const userId of userIds) {
            console.log(`Checking payments for user: ${userId}`);
            const userPayments = await storage.getPaymentsByUserId(userId as string);
            console.log(JSON.stringify(userPayments, null, 2));
        }
    } else {
        console.log("No loans found to check payments for.");
    }
}

check().catch(console.error).then(() => process.exit());
