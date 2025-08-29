import React from 'react'
import PaymentPage from '@/components/PaymentPage'
import { notFound } from 'next/navigation';
import connectDb from '@/db/connectDb';
import User from '@/models/User';

// Make the component async
const Username = async ({ params }) => {
    // Explicitly await params to satisfy the Next.js linter/compiler.
    // This ensures that `params` is fully resolved before you access its properties.
    // if the user is not found, show 404 page
    const checkuser = async () => {
        await connectDb()
        
        let u = await User.findOne({ username: params.username })
        if (!u) {
            notFound()
        }
    }
    await checkuser();

    return (
        <>
            {/* Access the username from the resolvedParams object */}
            <PaymentPage username={params.username} />
        </>
    )
}

export default Username

export async function generateMetadata({ params }) {
    // Fetch user data based on the username parameter
    return {
        title: `Support ${params.username} - Get Me A Chai`,
        description: `Support ${params.username} by buying them a chai (or more). Your donations help ${params.username} to keep creating great content!`,
    }
}