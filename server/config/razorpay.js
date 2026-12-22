// Razorpay is OPTIONAL for the first deployment.
// If keys are not set, payments stay disabled and the rest of the app runs normally.
const Razorpay = require("razorpay");

let instance = null;
if (process.env.RAZORPAY_KEY && process.env.RAZORPAY_SECRET) {
    instance = new Razorpay({
        key_id: process.env.RAZORPAY_KEY,
        key_secret: process.env.RAZORPAY_SECRET,
    });
} else {
    console.log("Razorpay keys not set: payments are DISABLED (rest of the app works normally).");
}

exports.instance = instance;
exports.paymentsEnabled = Boolean(instance);
