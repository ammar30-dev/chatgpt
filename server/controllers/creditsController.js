import Transaction from "../models/Transaction.js"
import Stripe from 'stripe'
import User from "../models/User.js"

const plans = [
     {
        _id: "basic",
        name: "Basic",
        price: 10,
        credits: 100,
        features: ['100 text generations', '50 image generations', 
        'Standard support', 'Access to basic models']
    },
    {
        _id: "pro",
        name: "Pro",
        price: 20,
        credits: 500,
        features: ['500 text generations', '200 image generations', 
        'Priority support', 'Access to pro models', 
        'Faster response time']
    },
    {
        _id: "premium",
        name: "Premium",
        price: 30,
        credits: 1000,
        features: ['1000 text generations', '500 image generations', 
        '24/7 VIP support', 'Access to premium models', 
        'Dedicated account manager']
    }
]

// Api controller for getting all plan
export const getPlans = async (req, res) => {
    try {
        res.json({ success: true, plans })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)


// Api controller for purchasing a plan 
export const purchasePlan = async (req, res) => {
    try {
        const { planName, userId } = req.body;

        const plan = plans.find(p => p.name.toLowerCase() === planName.toLowerCase());
        if (!plan) return res.json({ success: false, message: "Invalid Plan" });

        // Create transaction with isPaid=false
        const transaction = await Transaction.create({
            userId,
            planId: plan._id,
            amount: plan.price,
            credits: plan.credits,
            isPaid: false
        });

        // Hardcoded frontend URLs
        const successUrl = `http://localhost:5173/loading?transactionId=${transaction._id}`;
        const cancelUrl = `http://localhost:5173/`;

        // Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    price_data: {
                        currency: "usd",
                        unit_amount: plan.price * 100,
                        product_data: { name: plan.name }
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: successUrl,
            cancel_url: cancelUrl,
            metadata: { transactionId: transaction._id.toString(), appId: 'chatgpt' },
        });

        res.json({ success: true, url: session.url });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};



// Api controller for confirming purchase and updating user credits
export const confirmPurchase = async (req, res) => {
    try {
        const { transactionId } = req.body;

        const transaction = await Transaction.findById(transactionId);
        if (!transaction) return res.json({ success: false, message: "Transaction not found" });

        if (transaction.isPaid)
            return res.json({ success: true, message: "Transaction already paid" });

        // Update user credits
        await User.findByIdAndUpdate(transaction.userId, { $inc: { credits: transaction.credits } });

        // Mark transaction as paid
        transaction.isPaid = true;
        await transaction.save();

        res.json({ success: true, message: "Payment confirmed, credits updated" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};
