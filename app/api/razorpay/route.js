import { NextResponse } from "next/server";
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils";
import Payment from "@/models/Payment";
import Razorpay from "razorpay";
import connectDb from "@/db/connectDb";
import User from "@/models/User";
export async function POST(req) {
    await connectDb()
    let body = await req.formData();
    body = Object.fromEntries(body);

    //check if razorpayOrderId and razorpayPaymentId are present
    let p = await Payment.findOne({ oid: body.razorpay_order_id });
    if (!p) {
        return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }
    // fetch the secret of the user to whom the payment was made
    let user = await User.findOne({ username: p.to_user });
    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const secret = user.razorpaysecret
    //verify the payment
    let xx = validatePaymentVerification({
        "order_id": body.razorpay_order_id,
        "payment_id": body.razorpay_payment_id
    },
        body.razorpay_signature,
        process.env.RAZORPAY_KEY_SECRET // Use the server-side key secret
    )

    if (xx) {
        //update the payment status in the database
        const updatedPayment = await Payment.findOneAndUpdate({ oid: body.razorpay_order_id }, { done: true }, { new: true })
        return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/${updatedPayment.to_user}?payment=true`)
    }

    else {
        return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
    }
}