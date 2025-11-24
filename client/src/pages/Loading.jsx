import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Loading = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState('Processing payment...');

  useEffect(() => {
    // Get transactionId from URL query string
    const params = new URLSearchParams(window.location.search);
    const transactionId = params.get('transactionId');

    const confirmPurchase = async () => {
      if (!transactionId) {
        setMessage('No transaction found.');
        return;
      }

      try {
        const { data } = await axios.post(
          'http://localhost:3000/api/credit/confirm', // your confirmPurchase endpoint
          { transactionId },
          {
            headers: { 'Content-Type': 'application/json' },
          }
        );

        if (data.success) {
          setMessage('Payment successful! Credits updated.');
        } else {
          setMessage(data.message || 'Payment failed.');
        }
      } catch (error) {
        console.error(error);
        setMessage('Error confirming payment.');
      }
    };

    confirmPurchase();

    // Redirect to home/dashboard after 8 seconds
    const timeout = setTimeout(() => {
      navigate('/');
    }, 8000);

    return () => clearTimeout(timeout);
  }, [navigate]);

  return (
    <div
      className="bg-gradient-to-b from-[#531B81] to-[#29184B] backdrop-opacity-60
    flex flex-col items-center justify-center h-screen w-screen text-white text-2xl"
    >
      <div
        className="w-10 h-10 rounded-full border-3 border-white 
      border-t-transparent animate-spin mb-6"
      ></div>
      <div>{message}</div>
    </div>
  );
};

export default Loading;
