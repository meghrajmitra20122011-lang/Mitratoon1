"use client";

import { useEffect, useState } from "react";

const ShoppingCart = () => <span className="text-lg">🛒</span>;
const Menu = () => <span className="text-xl">☰</span>;
const X = () => <span className="text-xl">✕</span>;

export default function ArtfolioStore() {
  const [cart, setCart] = useState([]);
  const [page, setPage] = useState("home");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [location, setLocation] = useState("Detecting location...");
  const [sdkLoaded, setSdkLoaded] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => setSdkLoaded(true);

    document.body.appendChild(script);

    const savedCart = localStorage.getItem("artfolio-cart");
    if (savedCart) setCart(JSON.parse(savedCart));

    const savedUser = localStorage.getItem("artfolio-user");
    if (savedUser) setUser(JSON.parse(savedUser));

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(
            `Lat: ${position.coords.latitude.toFixed(2)}, Lng: ${position.coords.longitude.toFixed(2)}`
          );
        },
        () => setLocation("Location access denied")
      );
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("artfolio-cart", JSON.stringify(cart));
  }, [cart]);

  const artworks = [
    {
      id: 1,
      title: "Cyber Samurai",
      price: 799,
      image:
        "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=1200&auto=format&fit=crop",
    },
    {
      id: 2,
      title: "Neon City",
      price: 999,
      image:
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200&auto=format&fit=crop",
    },
  ];

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const loginUser = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get("email");

    const demoUser = {
      name: email.toString().split("@")[0],
      email,
    };

    localStorage.setItem("artfolio-user", JSON.stringify(demoUser));
    setUser(demoUser);
    setShowLogin(false);
  };

  const handlePayment = () => {
    if (!sdkLoaded || !window.Razorpay) {
      alert("Razorpay not loaded");
      return;
    }

    const razor = new window.Razorpay({
      key: "rzp_test_YourRazorpayKey",
      amount: total * 100,
      currency: "INR",
      name: "MITRA ART",
      handler: function () {
        setCheckoutSuccess(true);
      },
    });

    razor.open();
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-5xl font-bold text-yellow-400 mb-8">
        MITRA ART
      </h1>

      {!user ? (
        <form
          onSubmit={loginUser}
          className="bg-zinc-900 p-6 rounded-3xl max-w-md mb-10"
        >
          <input
            name="email"
            type="email"
            placeholder="Enter Email"
            required
            className="w-full p-4 rounded-xl text-black"
          />

          <button
            type="submit"
            className="mt-4 bg-yellow-400 text-black px-6 py-3 rounded-xl font-bold"
          >
            Continue
          </button>
        </form>
      ) : (
        <p className="mb-8">Logged in as {user.name}</p>
      )}

      <p className="mb-8 text-gray-400">📍 {location}</p>

      <div className="grid md:grid-cols-2 gap-8">
        {artworks.map((art) => (
          <div
            key={art.id}
            className="bg-zinc-900 rounded-3xl overflow-hidden"
          >
            <img
              src={art.image}
              alt={art.title}
              className="h-72 w-full object-cover"
            />

            <div className="p-5">
              <h2 className="text-3xl font-bold">{art.title}</h2>
              <p className="text-yellow-400 mt-2">₹{art.price}</p>

              <button
                onClick={() => setCart((prev) => [...prev, art])}
                className="mt-4 bg-yellow-400 text-black px-5 py-3 rounded-xl"
              >
                Add To Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 bg-zinc-900 p-8 rounded-3xl">
        <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
          <ShoppingCart /> Cart
        </h2>

        <p>Total Items: {cart.length}</p>
        <p className="text-yellow-400 text-2xl mt-2">₹{total}</p>

        <button
          onClick={handlePayment}
          className="mt-6 bg-yellow-400 text-black px-6 py-3 rounded-xl font-bold"
        >
          Pay Now
        </button>

        {checkoutSuccess && (
          <p className="text-green-400 mt-4">
            Payment Successful!
          </p>
        )}
      </div>
    </div>
  );
}
