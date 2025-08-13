import React from 'react'
import PaymentPage from '@/components/PaymentPage'

// Make the component async
const Username = async ({ params }) => {
    // Explicitly await params to satisfy the Next.js linter/compiler.
    // This ensures that `params` is fully resolved before you access its properties.
    const resolvedParams = await params; 

    return (
        <>
            {/* Access the username from the resolvedParams object */}
            <PaymentPage username={resolvedParams.username}/>
        </>
    )
} 

export default Username