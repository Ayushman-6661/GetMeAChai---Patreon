// useractions.js
"use server"

import Razorpay from "razorpay"
import connectDb from "@/db/connectDb"
import Payment from "@/models/Payment"

export const initiate = async (amount, to_username, paymentform) => {
    try {
        await connectDb()

        // --- Server-side Razorpay instance initialization ---
        // Use the dedicated SERVER-SIDE environment variables
        var instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,        // <-- CORRECTED: Access the non-public key ID
            key_secret: process.env.RAZORPAY_KEY_SECRET // Access the non-public key secret
        })
        // --- END Server-side initialization ---

        // --- REMOVE THIS REDUNDANT ORDER CREATION ---
        // This call is creating a fixed order and is not using your dynamic options
        // instance.orders.create({
        //     amount: 50000,
        //     currency: "INR",
        //     receipt: "receipt#1",
        //     notes: {
        //         key1: "value3",
        //         key2: "value2"
        //     }
        // })
        // --- END REMOVAL ---
        
        let options = {
            amount: Number.parseInt(amount), // Ensure amount is an integer (in paise)
            currency: "INR",
            receipt: `receipt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`, // Unique receipt ID
            notes: { // Pass notes from paymentform
                name: paymentform.name,
                message: paymentform.message,
                to_user: to_username
            }
        }

        let x = await instance.orders.create(options)
        console.log("Server: Razorpay Order Created:", x.id); // For debugging

        // Create a new payment record in your database
        await Payment.create({
            oid: x.id,
            name: paymentform.name,
            to_user: to_username,
            message: paymentform.message,
            amount: amount,
        })
        console.log("Server: Payment record saved to DB.");

        return { id: x.id, amount: x.amount, currency: x.currency };

    } catch (error) {
        console.error("Server Action Error (initiate):", error);
        // Re-throw the error for Next.js to handle and for client to catch
        throw new Error(`Failed to create Razorpay order: ${error.message || 'Unknown server error'}`);
    }
}