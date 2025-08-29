// PaymentPage.js (client component)
"use client"
import React, { useEffect, useState } from 'react'
import Script from 'next/script'
import { initiate } from '@/actions/useractions'
import { fetchuser } from '@/actions/useractions'
import { fetchPayments } from '@/actions/useractions'
import { useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Bounce } from 'react-toastify';
import { useRouter } from 'next/navigation'
import { notFound } from "next/navigation"


const PaymentPage = ({ username }) => {
    // const { data: session } = useSession()
    const [paymentform, setpaymentform] = useState({ name: "", message: "", amount: "" })
    const [currentUser, setcurrentUser] = useState({})
    const [payments, setPayments] = useState([])
    const SearchParams = useSearchParams()
    const router = useRouter()
    
    useEffect(() => {
        getData()
    }, [])

    useEffect(() => {
        if (SearchParams.get("payment") == "true") {
            toast('Thanks for your Donation!', {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "light",
                transition: Bounce,
                
            });
            router.push(`/${username}`) // Redirect to the same page to reset query params
        }

    }, [])

    const handleChange = (e) => {
        setpaymentform({ ...paymentform, [e.target.name]: e.target.value })
    }

    const getData = async () => {
        let u = await fetchuser(username)
        setcurrentUser(u)
        let dbpayments = await fetchPayments(username)
        setPayments(dbpayments)
        console.log(u, dbpayments)
    }

    const pay = async (amountInPaise) => {
        // 1. Ensure Razorpay SDK is loaded
        if (typeof window === 'undefined' || !window.Razorpay) {
            console.error("Razorpay SDK not loaded.");
            alert("Payment system not ready. Please try again in a moment.");
            return;
        }

        // 2. Get the orderId from the server
        let a = await initiate(amountInPaise, username, paymentform);

        if (!a || !a.id) {
            console.error("Failed to get order ID from server:", a);
            alert("Could not initiate payment. Please try again.");
            return;
        }

        let orderId = a.id;

        // 3. Configure Razorpay options
        var options = {
            "key": currentUser.razorpayid, // <-- CORRECTED: REMOVED QUOTES around process.env.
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
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />
            
            

            <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="beforeInteractive"></Script>

            <div className='cover w-full  relative'>
                <img className="object-cover w-full h-48 md:h-[350px]" src={currentUser.coverpic} alt="" />
                <div className='absolute -bottom-14 right-[40%] md:right-[46%] border rounded-t-sm border-white bg-black'>
                    <img width={100} height={100} src={currentUser.profilepic} alt="" />
                </div>
            </div>
            <div className='info flex flex-col  justify-center items-center my-16 gap-2 '>
                <div className='text-white text-xl font-bold'>
                    @{username}
                </div>

                <div className='text-slate-400'>
                    Lets Help {username} get a chai!
                </div>
                <div className='text-slate-400'>
                    {payments.length} Payments. {currentUser.name} has raised ₹{payments.reduce((total, p) => total + p.amount, 0)} so far!
                </div>

                <div className='payment flex gap-3 w-[80%] mt-11 flex-col md:flex-row'>
                    <div className="supporters w-full md:w-1/2 bg-slate-900 rounded-lg text-white p-7">
                        <h2 className='text-2xl font-bold my-5'>Top 10 Supporters</h2>
                        <ul className='mx-3 text-sm'>
                            {payments.length === 0 && <p className='  text-slate-400'>No supporters yet</p>}
                            {payments.map((p, i) => {
                                return <li key={i} className='my-4 flex gap-2 items-center'>

                                    <img width={33} src="/avatar.gif" alt="user avatar" />
                                    <span>
                                        {p.name} donated <span className='font-bold'>₹{p.amount}</span> with a message "{p.message}"
                                    </span>
                                </li>
                            }
                            )}

                        </ul>
                    </div>

                    <div className="makePayment w-full md:w-1/2 bg-slate-900 rounded-lg text-white p-10">
                        <h2 className='text-2xl font-bold my-5'>Make a Payment</h2>
                        <p className='text-slate-400'>Support this creator by making a payment</p>
                        <div className='flex flex-col gap-3 mt-5'>
                            <input onChange={handleChange} value={paymentform.name} name='name' type="text" placeholder='Enter Name' className='bg-slate-800 p-2 rounded-lg w-full' />
                            <input onChange={handleChange} value={paymentform.message} name='message' type="text" placeholder='Enter Message' className='bg-slate-800 p-2 rounded-lg w-full' />

                            <input onChange={handleChange} value={paymentform.amount} name='amount' type="number" placeholder='Enter Amount (₹)' className='bg-slate-800 p-2 rounded-lg w-full' />
                            <button onClick={() => pay(Number.parseInt(paymentform.amount) * 100)} // Convert to number and multiply for paise
                                type="button"
                                // onClick={() => pay(Number(paymentform.amount) * 100)} // Convert to number and multiply for paise
                                className="text-white bg-gradient-to-br from-purple-600 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-sm px-4 py-3.5 text-center me-2 disabled:bg-slate-500 disabled:from-slate-500 
                                disabled:to-slate-500  disabled:cursor-not-allowed" disabled={paymentform.name?.length < 3 || paymentform.message?.length < 4 || !paymentform.amount || paymentform.amount <= 0}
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