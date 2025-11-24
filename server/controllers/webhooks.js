import Stripe from 'stripe';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';

export const stripeWebhook = async (req, res) => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const sig = req.headers['stripe-signature'];
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (error) {
        return res.status(400).send(`Webhook Error: ${error.message}`);
    }

    try {
        switch (event.type) {
        case "checkout.session.completed": {
            const session = event.data.object;
            const { transactionId, appId } = session.metadata;

            if (appId === "chatgpt") {
                const transaction = await Transaction.findOne({ _id: transactionId, isPaid: false });
                if (transaction) {
                    // Update user credits
                    await User.updateOne(
                        { _id: transaction.userId },
                        { $inc: { credits: transaction.credits } }
                    );

                    // Mark transaction as paid
                    transaction.isPaid = true;
                    await transaction.save();
                }
            }
            break;
        }
        default:
            console.log("Unhandled event type:", event.type);
            break;
        }


        
        res.json({received: true});
    } catch (error) {
        console.error("Error processing webhook:", error);
        res.status(500).json({error: 'Internal Server Error'});
    }

}