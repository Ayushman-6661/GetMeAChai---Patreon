// useractions.js
"use server"

import Razorpay from "razorpay"
import connectDb from "@/db/connectDb"
import Payment from "@/models/Payment"
import User from "@/models/User"
import Email from "next-auth/providers/email"




export const initiate = async (amount, to_username, paymentform) => {
    try {
        await connectDb()
        // fetch the secrret of the user to whom the payment was made
        let user = await User.findOne({ username: to_username });
        const secret = user.razorpaysecret;
        // --- Server-side Razorpay instance initialization ---
        // Use the dedicated SERVER-SIDE environment variables
        var instance = new Razorpay({
            key_id: user.razorpayid,        // <-- CORRECTED: Access the non-public key ID
            key_secret: secret // Access the non-public key secret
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
            amount: amount / 100,
        })
        console.log("Server: Payment record saved to DB.");

        return { id: x.id, amount: x.amount, currency: x.currency };

    } catch (error) {
        console.error("Server Action Error (initiate):", error);
        // Re-throw the error for Next.js to handle and for client to catch
        throw new Error(`Failed to create Razorpay order: ${error.message || 'Unknown server error'}`);
    }
}

export const fetchuser = async (username) => {
    await connectDb()
    let u = await User.findOne({ username }).lean()
    if (!u) return null
    return JSON.parse(JSON.stringify(u))   // ✅ serialize to plain object
}

export const fetchPayments = async (username) => {
    await connectDb()
    let p = await Payment.find({ to_user: username, done: true }).sort({ amount: -1 }).limit(10).lean()
    return JSON.parse(JSON.stringify(p))   // ✅ serialize array
}

export const updateProfile = async (data, oldusername) => {
    await connectDb()
    let ndata = Object.fromEntries(data)
    // if the username is being changed, check if the new username already exists
    if (oldusername !== ndata.username) {
        let u = await User.findOne({ username: ndata.username })
        if (u) {
            return { error: "Username already exists" }
        }
        await User.updateOne({ email: ndata.email }, ndata)

        await Payment.updateMany({ to_user: oldusername }, { to_user: ndata.username })
    }

    else {
        await User.updateOne({ email: ndata.email }, ndata)
    }
}

// useractions.js
