
import "dotenv/config";
import { storage } from "../../server/storage";
import fs from "fs";
import path from "path";

async function main() {
    console.log("--- DEBUGGING DATA ---");
    try {
        // 1. Loans
        console.log("\n--- LOANS ---");
        const loans = await storage.getAllLoanApplications();
        console.log(`Found ${loans.length} loans.`);
        loans.forEach(l => {
            console.log(`Loan [${l.id}]`);
            console.log(`  User: ${l.userId}`);
            console.log(`  Amount: ${l.amount} (Type: ${typeof l.amount})`);
            console.log(`  Status: "${l.status}"`);
            console.log(`  EMI: ${l.emi}`);
        });

        if (loans.length > 0) {
            console.log("\n--- PAYMENTS ---");
            // Check payments for all extracted userIDs from loans to be thorough
            const userIds = [...new Set(loans.map(l => l.userId))];

            for (const uid of userIds) {
                const payments = await storage.getPaymentsByUserId(uid);
                console.log(`User [${uid}] has ${payments.length} payments.`);
                payments.forEach(p => console.log(`  - Amount: ${p.amount} Status: ${p.status}`));
            }
        }

        // 2. Uploads
        console.log("\n--- UPLOADS ---");
        const uploadDir = path.join(process.cwd(), "server/uploads");
        if (fs.existsSync(uploadDir)) {
            const files = fs.readdirSync(uploadDir);
            console.log(`Directory: ${uploadDir}`);
            console.log(`File Count: ${files.length}`);
            files.forEach(f => console.log(`  - ${f}`));
        } else {
            console.log(`Directory does not exist: ${uploadDir}`);
        }

    } catch (err) {
        console.error("Error:", err);
    }
    process.exit(0);
}

main();
