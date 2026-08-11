import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Check, CreditCard, Shield, Clock, Users } from 'lucide-react';
import LandingLayout from '@/layouts/landing-layout';

interface SubscribePageProps {
  province: string;
  plan: string;
  pricing: {
    name: string;
    subtitle: string;
    price: string;
    oldPrice?: string;
    save?: string;
    badge?: string;
    features: string[];
  };
}

const SubscribePage: React.FC<SubscribePageProps> = ({ province, plan, pricing }) => {
  const benefits = [
    {
      icon: Shield,
      title: 'No Refund Policy',
      description: 'All premium purchases are final and non-refundable once access is granted.',
    },
    {
      icon: Clock,
      title: 'Instant Access',
      description: 'Get immediate access to all study materials and practice tests',
    },
    {
      icon: Users,
      title: 'Expert Support',
      description: 'Get help from certified driving instructors',
    },
  ];

  const formatPlanName = (planSlug: string) => {
    return planSlug.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const formatProvinceName = (provinceSlug: string) => {
    return provinceSlug.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <LandingLayout>
      <Head title={`Subscribe to ${formatPlanName(plan)} - ${formatProvinceName(province)} Driver Test Prep`} />
      
      <div className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <Link 
              href={`/province/${province}`}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4 inline-block"
            >
              ← Back to {formatProvinceName(province)}
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Complete Your {formatPlanName(plan)} Subscription
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get instant access to comprehensive {formatProvinceName(province)} driver test preparation
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Plan Summary */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-lg p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{pricing.name}</h2>
                    <p className="text-gray-600">{pricing.subtitle}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-gray-900">${pricing.price}</div>
                    {pricing.oldPrice && (
                      <div className="text-lg text-gray-400 line-through">${pricing.oldPrice}</div>
                    )}
                  </div>
                </div>

                {pricing.badge && (
                  <div className="inline-block bg-yellow-100 text-yellow-800 text-sm font-bold px-3 py-1 rounded-full mb-6">
                    {pricing.badge}
                  </div>
                )}

                <div className="space-y-4 mb-8">
                  <h3 className="font-semibold text-gray-900 mb-4">What's included:</h3>
                  {pricing.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Benefits */}
                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Why choose us:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {benefits.map((benefit, index) => (
                      <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                        <benefit.icon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                        <h4 className="font-semibold text-gray-900 text-sm mb-1">{benefit.title}</h4>
                        <p className="text-xs text-gray-600">{benefit.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
                <div className="flex items-center gap-3 mb-6">
                  <CreditCard className="w-6 h-6 text-blue-600" />
                  <h3 className="text-xl font-bold text-gray-900">Payment Information</h3>
                </div>

                <form className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="1234 5678 9012 3456"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="MM/YY"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="123"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="John Doe"
                    />
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">${pricing.price}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Tax</span>
                      <span className="font-medium">$0.00</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-2 border-t">
                      <span>Total</span>
                      <span className="text-blue-600">${pricing.price}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Shield className="w-5 h-5" />
                    Complete Purchase - ${pricing.price}
                  </button>

                  <div className="text-xs text-gray-500 text-center">
                    <p>By completing this purchase you agree to our</p>
                    <div className="flex justify-center gap-2 mt-1">
                      <Link href="/terms" className="text-blue-600 hover:underline">Terms of Service</Link>
                      <span>&</span>
                      <Link href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Trust Signals */}
          <div className="mt-12 text-center">
            <div className="flex justify-center items-center gap-8 text-gray-600">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-500" />
                <span className="text-sm">Secure Payment</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" />
                <span className="text-sm">Instant Access</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                <span className="text-sm">Final sale</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LandingLayout>
  );
};

export default SubscribePage;
