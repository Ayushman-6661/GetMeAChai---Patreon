// PaymentPage.js (client component)
"use client"
import React, { useState } from 'react'
import Script from 'next/script'
import { initiate } from '@/actions/useractions'


const PaymentPage = ({ username }) => {
    const [paymentform, setpaymentform] = useState({ name: "", message: "", amount: "" })
    const handleChange = (e) => {
        setpaymentform({ ...paymentform, [e.target.name]: e.target.value })
    }

    const pay = async (amountInPaise) => {
        // 1. Ensure Razorpay SDK is loaded
        if (typeof window === 'undefined' || !window.Razorpay) {
            console.error("Razorpay SDK not loaded.");
            alert("Payment system not ready. Please try again in a moment.");
            return;
        }
        
        // 2. Get the orderId from the server
        let initiateResponse = await initiate(amountInPaise, username, paymentform);

        if (!initiateResponse || !initiateResponse.id) {
            console.error("Failed to get order ID from server:", initiateResponse);
            alert("Could not initiate payment. Please try again.");
            return;
        }

        let orderId = initiateResponse.id;

        // 3. Configure Razorpay options
        var options = {
            "key": process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // <-- CORRECTED: REMOVED QUOTES around process.env.
            "amount": amountInPaise,
            "currency": "INR",
            "name": "Buy Me A Chai",
            "description": `Support to ${username}`,
            "image": "/logo.png", // Recommended: Use a logo from your public folder
            "order_id": orderId,
            "callback_url": `${process.env.NEXT_PUBLIC_APP_URL}/api/razorpay`,
            "prefill": {
                "name": paymentform.name || "",
                "email": paymentform.email || "",
                "contact": paymentform.contact || ""
            },
            "notes": {
                "address": "Creator Support",
                "message": paymentform.message || ""
            },
            "theme": {
                "color": "#3399cc"
            }
        }

        // 4. Open Razorpay checkout using the object available on 'window'
        var rzp1 = new window.Razorpay(options); // <-- CORRECTED: Use window.Razorpay
        rzp1.open();
    }

    return (
        <>
            <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="beforeInteractive"></Script>

            <div className='cover w-full  relative'>
                <img className="object-cover w-full h-[350px]" src="https://c10.patreonusercontent.com/4/patreon-media/p/campaign/4842667/452146dcfeb04f38853368f554aadde1/eyJ3IjoxNjAwLCJ3ZSI6MX0%3D/18.gif?token-hash=mwdFkhfcK_xNSCIBXxKJdmxkF7AfAw8JXOtiRF3bT5I%3D&token-time=1754265600" alt="" />
                <div className='absolute -bottom-14 right-[47%] border rounded-t-sm border-white bg-black'>
                    <img width={100} height={100} src="/avatar.gif" alt="Creator Avatar" />
                </div>
            </div>
            <div className='info flex flex-col justify-center items-center my-16 gap-2 '>
                <div className='text-white text-xl font-bold'>
                    @{username}
                </div>

                <div className='text-slate-400'>
                    Creating Animated art for VTT's
                </div>
                <div className='text-slate-400'>
                    .18,827 members .100 Posts .$18,320/release
                </div>

                <div className='payment flex gap-3 w-[80%] mt-11'>
                    <div className="supporters w-1/2 bg-slate-900 rounded-lg text-white p-7">
                        <h2 className='text-2xl font-bold my-5'>Supporters</h2>
                        <ul className='mx-3 text-sm'>
                            <li className='my-4 flex gap-2 items-center'>
                                <img width={33} src="/avatar.gif" alt="user avatar" />
                                <span>
                                    Shubham donated <span className='font-bold'>₹30</span> with a message "Keep up the good work!"
                                </span>
                            </li>
                            <li className='my-4 flex gap-2 items-center'>
                                <img width={33} src="/avatar.gif" alt="user avatar" />
                                <span>
                                    Shubham donated <span className='font-bold'>₹30</span> with a message "Keep up the good work!"
                                </span>
                            </li>
                            <li className='my-4 flex gap-2 items-center'>
                                <img width={33} src="/avatar.gif" alt="user avatar" />
                                <span>
                                    Shubham donated <span className='font-bold'>₹30</span> with a message "Keep up the good work!"
                                </span>
                            </li>
                        </ul>
                    </div>

                    <div className="makePayment w-1/2 bg-slate-900 rounded-lg text-white p-10">
                        <h2 className='text-2xl font-bold my-5'>Make a Payment</h2>
                        <p className='text-slate-400'>Support this creator by making a payment</p>
                        <div className='flex flex-col gap-3 mt-5'>
                            <input onChange={handleChange} value={paymentform.name} name='name' type="text" placeholder='Enter Name' className='bg-slate-800 p-2 rounded-lg w-full' />
                            <input onChange={handleChange} value={paymentform.message} name='message' type="text" placeholder='Enter Message' className='bg-slate-800 p-2 rounded-lg w-full' />

                            <input onChange={handleChange} value={paymentform.amount} name='amount' type="number" placeholder='Enter Amount (₹)' className='bg-slate-800 p-2 rounded-lg w-full' />
                            <button
                                type="button"
                                onClick={() => pay(Number(paymentform.amount) * 100)} // Convert to number and multiply for paise
                                className="text-white bg-gradient-to-br from-purple-600 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-sm px-4 py-3.5 text-center me-2 "
                            >
                                Pay
                            </button>
                        </div>
                        <div className='flex gap-2 mt-5'>
                            <button className='bg-slate-800 p-2 rounded-lg' onClick={() => pay(1000)}>Pay ₹10</button>
                            <button className='bg-slate-800 p-2 rounded-lg' onClick={() => pay(2000)}>Pay ₹20</button>
                            <button className='bg-slate-800 p-2 rounded-lg' onClick={() => pay(3000)}>Pay ₹30</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default PaymentPage;