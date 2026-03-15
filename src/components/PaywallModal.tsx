/**
 * Paywall Modal Component
 *
 * Single-step modal:
 * - Paywall offer with PayPal payment
 *
 * Uses PayPal JS SDK for inline checkout.
 * On success, verifies payment via Supabase backend.
 */

import { useState, useEffect, useRef } from 'react';
import { X, CheckCircle, Crown, Loader2 } from 'lucide-react';
import { storePayment } from '../lib/payment';
import { detectCountry } from '../lib/geo';

declare global {
    interface Window {
        paypal?: any;
    }
}

interface PaywallModalProps {
    uid: string;
    email: string;
    onClose: () => void;
    onUnlocked: () => void;
}

export default function PaywallModal({ onClose, onUnlocked, email }: PaywallModalProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [country, setCountry] = useState<string | null>(null);
    const paypalContainerRef = useRef<HTMLDivElement>(null);
    const paypalButtonsRendered = useRef(false);

    useEffect(() => {
        detectCountry().then(setCountry);
    }, []);

    useEffect(() => {
        if (!country || country === 'IN') return;

        // Load PayPal JS SDK if not already loaded for non-IN
        const paypalClientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;

        if (!paypalClientId) {
            setError('Payment service not configured');
            return;
        }

        if (window.paypal && !paypalButtonsRendered.current) {
            renderPayPalButtons();
            return;
        }

        if (!window.paypal) {
            const script = document.createElement('script');
            script.src = `https://www.paypal.com/sdk/js?client-id=${paypalClientId}&currency=USD`;
            script.async = true;
            script.onload = () => renderPayPalButtons();
            script.onerror = () => setError('Failed to load payment service');
            document.body.appendChild(script);
        }

        return () => {
            paypalButtonsRendered.current = false;
        };
    }, [country]);

    function renderPayPalButtons() {
        if (!paypalContainerRef.current || paypalButtonsRendered.current || !window.paypal) return;
        paypalButtonsRendered.current = true;

        window.paypal.Buttons({
            style: {
                layout: 'vertical',
                color: 'black',
                shape: 'rect',
                label: 'pay',
                height: 45,
            },
            createOrder: (_data: any, actions: any) => {
                return actions.order.create({
                    purchase_units: [{
                        description: "ResumeForge - Lifetime Premium Access",
                        amount: {
                            value: "4.99",
                            currency_code: "USD",
                        },
                    }],
                });
            },
            onApprove: async (_data: any, actions: any) => {
                setIsProcessing(true);
                setError('');

                try {
                    const order = await actions.order.capture();
                    const paymentId = order.id;

                    // Store payment in Supabase backend
                    const result = await storePayment(email, paymentId, 'paypal');

                    if (result) {
                        onUnlocked();
                    } else {
                        setError('Payment storage failed. Please contact support.');
                    }
                } catch (err) {
                    console.error('Payment error:', err);
                    setError('Payment failed. Please try again.');
                } finally {
                    setIsProcessing(false);
                }
            },
            onError: (err: any) => {
                console.error('PayPal error:', err);
                setError('Payment service error. Please try again.');
            },
        }).render(paypalContainerRef.current);
    }

    const handleRazorpay = async () => {
        setError('');
        try {
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: 19900, // INR 199.00
                currency: "INR",
                name: "ResumeForge",
                description: "ATS Premium Resume Download",
                handler: async function (response: any) {
                    setIsProcessing(true);
                    try {
                        const result = await storePayment(
                            email,
                            response.razorpay_payment_id,
                            "razorpay"
                        );
                        if (result) {
                            onUnlocked();
                        } else {
                            setError('Payment storage failed. Please contact support.');
                        }
                    } catch (err) {
                        console.error('Payment save error:', err);
                        setError('Failed to record payment.');
                    } finally {
                        setIsProcessing(false);
                    }
                },
                theme: { color: "#000000" }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response: any) {
                console.error(response.error);
                setError('Payment failed. Please try again.');
            });
            rzp.open();
        } catch (err) {
            console.error('Razorpay initialization error:', err);
            setError('Failed to initialize Razorpay.');
        }
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden animate-scaleIn">
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors z-10"
                >
                    <X size={20} />
                </button>

                <div>
                    {/* Header gradient */}
                    <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-8 pt-8 pb-6 text-center">
                        <div className="inline-flex items-center justify-center w-14 h-14 bg-white/10 rounded-full mb-4">
                            <Crown size={28} className="text-yellow-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">
                            Unlock ResumeForge Premium
                        </h2>
                        <p className="text-gray-300 text-sm">
                            Lifetime access – <span className="text-white font-semibold">
                                {country === null ? '...' : country === 'IN' ? '₹199' : '$4.99'}
                            </span> one-time
                        </p>
                    </div>

                    {/* Features */}
                    <div className="px-8 py-6 space-y-4">
                        <div className="flex items-start gap-3">
                            <CheckCircle size={18} className="text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700 text-sm">ATS-optimized PDF download</span>
                        </div>
                        <div className="flex items-start gap-3">
                            <CheckCircle size={18} className="text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700 text-sm">Unlimited resume edits</span>
                        </div>
                        <div className="flex items-start gap-3">
                            <CheckCircle size={18} className="text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700 text-sm">Priority updates</span>
                        </div>
                    </div>

                    {/* PayPal Buttons / Processing */}
                    <div className="px-8 pb-8 space-y-3">
                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm text-center">
                                {error}
                            </div>
                        )}

                        {country === null ? (
                            <div className="flex items-center justify-center py-6 text-gray-500">
                                <Loader2 size={24} className="animate-spin" />
                            </div>
                        ) : country === 'IN' ? (
                            <button
                                onClick={handleRazorpay}
                                disabled={isProcessing}
                                className="w-full py-3 bg-gradient-to-r from-gray-900 to-gray-800 text-white font-semibold rounded-xl hover:from-gray-800 hover:to-gray-700 transition-all shadow-md flex items-center justify-center gap-2"
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        <span>Processing...</span>
                                    </>
                                ) : (
                                    <span>Pay setup ₹199</span>
                                )}
                            </button>
                        ) : isProcessing ? (
                            <div className="flex items-center justify-center gap-2 py-4 text-gray-600">
                                <Loader2 size={20} className="animate-spin" />
                                <span className="font-medium">Verifying payment...</span>
                            </div>
                        ) : (
                            <div ref={paypalContainerRef} id="paypal-button-container" />
                        )}

                        <button
                            onClick={onClose}
                            className="w-full py-2.5 text-gray-400 text-sm hover:text-gray-600 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
