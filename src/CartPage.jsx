import { useEffect, useState } from 'react';
import {
  INDIAN_CITIES,
  validateAllFields,
  validateField,
} from '../shared/orderValidation';
import { getPosterPlaceholder, getPosterUrl } from './omdb';
import { Link } from './router';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  paymentMethod: 'Card',
};

export default function CartPage({
  cart,
  onUpdateQty,
  onRemoveFromCart,
  onClearCart,
}) 

{
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [savedOrder, setSavedOrder] = useState(null);

  const [orders, setOrders] = useState([]);

  const [ordersLoading, setOrdersLoading] = useState(true);

  async function loadOrders() {
    setOrdersLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (!res.ok) throw new Error('Could not load saved orders');
      const data = await res.json();
      setOrders(data.orders || []);
    } 
    catch {
      setOrders([]);
    }
     finally {
      setOrdersLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, 
  []);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );







  function handleChange(e) {
    const { name, value } = e.target;
    if (error) setError('');
    setForm(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
    setFieldErrors(prev => ({
      ...prev,
      [name]: validateField(name, value),
    }));
  }

  function handleBlur(e) {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    setFieldErrors(prev => ({
      ...prev,
      [name]: validateField(name, value),
    }));
  }

  function getFieldClass(name) {
    if (!touched[name]) return '';
    return fieldErrors[name] ? 'input-error' : 'input-valid';
  }

  async function handleCheckout(e) {
    e.preventDefault();
    setError('');

    if (cart.length === 0) {
      setError('Add at least one movie to your cart first.');
      return;
    }

    const errors = validateAllFields(form);
    const allTouched = Object.keys(INITIAL_FORM).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouched(allTouched);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setError('Please fix the highlighted fields before placing your order.');
      return;
    }

    setSubmitting(true);

    try 
    {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({
          customer: form,
          items: cart,
        }),

      });

      const text = await res.text();
      if (!text) 
        {
        if (!res.ok) 
          
          {

          throw new Error(
            `Backend server did not respond (HTTP ${res.status}). Make sure the backend server is running (npm run server).`

          );

        }

        throw new Error('Server returned an empty response.');
      }

      let data = {};
      try 
      {
        data = JSON.parse(text);

      } 
      catch 
      {
        throw new Error('Server returned an invalid response. Make sure the backend server is running.');

      }

      if (!res.ok) 
        {
        throw new Error(data.error || 'Failed to place order');
      }


      setSavedOrder(data.order);
      setForm(INITIAL_FORM);
      setFieldErrors({});
      setTouched({});
      onClearCart();
      await loadOrders();

    } 


    catch (err) 
    {
      setError(err?.message || 'Could not save order');
    } 

    finally 
    {
      setSubmitting(false);

    }
  }

  return (
    <section className="cart-page">
      <div className="catalog-header">
        <h2>Shopping Cart ({totalItems})</h2>
        <Link to="/catalog" className="inline-link">
          ← Continue Browsing Catalog
        </Link>
      </div>

      {savedOrder && (
        <div className="order-success-banner">
          <div>
            <strong>Order #{savedOrder.id} confirmed!</strong>
            <p>
              Saved buyer details for <strong>{savedOrder.customer_name}</strong> ({savedOrder.email})
              — Total ${Number(savedOrder.total_amount).toFixed(2)}.
            </p>
          </div>
        </div>
      )}

      {cart.length === 0 ? (
        <div className="empty">
          <p>Your cart is empty.</p>

          <Link to="/catalog" className="catalog-url-pill">
            Browse Movies Catalog →
          </Link>

        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-panel">
            {cart.map(item => {
              const subtotal = Number(item.price) * item.quantity;
              return (
                <div key={item.imdbID} className="cart-item">
                  <Link to={`/movie/${item.imdbID}`} state={{ movie: item }}>
                    <img
                      src={getPosterUrl(item)}
                      alt={item.Title}
                      onError={e => {
                        e.target.onerror = null;
                        e.target.src = getPosterPlaceholder(item.Title);
                      }}
                    />
                  </Link>

                  <div className="cart-item-info">
                    <Link
                      to={`/movie/${item.imdbID}`}
                      state={{ movie: item }}
                      className="cart-item-title"
                    >
                      {item.Title}
                    </Link>
                    <p className="cart-item-meta">
                      {item.Year} • ${Number(item.price).toFixed(2)} each

                    </p>

                    <div className="cart-qty-row">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(item.imdbID, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span className="qty-val">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => onUpdateQty(item.imdbID, item.quantity + 1)}
                      >
                        +
                      </button>
                      <span className="cart-item-subtotal">${subtotal.toFixed(2)}</span>
                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => onRemoveFromCart(item.imdbID)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="cart-total-bar">
              <span>Total ({totalItems} {totalItems === 1 ? 'movie' : 'movies'})</span>
              <strong>${totalAmount.toFixed(2)}</strong>
            </div>
          </div>

          <form className="checkout-form" onSubmit={handleCheckout} noValidate>
            <h3>Buyer Details</h3>
            <p className="checkout-subtitle">
              Fill in your details to complete the purchase and save your order to the database.
            </p>

            {error && <p className="form-error">{error}</p>}

            <label>
              Full Name
              <input
                type="text"
                name="name"
                className={getFieldClass('name')}
                placeholder="Rahul Sharma"
                value={form.name}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {touched.name && fieldErrors.name && (
                <span className="field-error">{fieldErrors.name}</span>
              )}
            </label>

            <label>
              Email
              <input
                type="email"
                name="email"
                className={getFieldClass('email')}
                placeholder="rahul@example.com"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {touched.email && fieldErrors.email && (
                <span className="field-error">{fieldErrors.email}</span>
              )}
            </label>

            <label>
              Phone Number
              <input
                type="tel"
                name="phone"
                maxLength={20}
                className={getFieldClass('phone')}
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {touched.phone && fieldErrors.phone && (
                <span className="field-error">{fieldErrors.phone}</span>
              )}
            </label>

            <label>
              Street Address
              <input
                type="text"
                name="address"
                maxLength={200}
                className={getFieldClass('address')}
                placeholder="Flat 4B, MG Road"
                value={form.address}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {touched.address && fieldErrors.address && (
                <span className="field-error">{fieldErrors.address}</span>
              )}
            </label>

            <div className="form-row">
              <label>
                City (India)
                <select
                  name="city"
                  className={getFieldClass('city')}
                  value={form.city}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="">Select a city</option>
                  {INDIAN_CITIES.map(city => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                {touched.city && fieldErrors.city && (
                  <span className="field-error">{fieldErrors.city}</span>
                )}
              </label>

              <label>
                PIN Code
                <input
                  type="text"
                  name="postalCode"
                  inputMode="numeric"
                  maxLength={6}
                  className={getFieldClass('postalCode')}
                  placeholder="400001"
                  value={form.postalCode}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {touched.postalCode && fieldErrors.postalCode && (
                  <span className="field-error">{fieldErrors.postalCode}</span>
                )}
              </label>
            </div>

            <label>
              Payment Method
              <select
                name="paymentMethod"
                className={getFieldClass('paymentMethod')}
                value={form.paymentMethod}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="Card">Credit / Debit Card</option>
                <option value="UPI">UPI</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
              </select>
              {touched.paymentMethod && fieldErrors.paymentMethod && (
                <span className="field-error">{fieldErrors.paymentMethod}</span>
              )}
            </label>

            <button
              type="submit"
              className="checkout-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Saving Order...' : `Buy Now ($${totalAmount.toFixed(2)})`}
            </button>
          </form>
        </div>
      )}

{/* Order History */}
      <div className="orders-history">

        <h3>Saved Orders (Database)</h3>
        {ordersLoading ? (
          <p className="catalog-count">Loading saved orders...</p>

        ) : orders.length === 0 ? (
          <p className="catalog-count">No orders saved in the database yet.</p>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order.id} className="order-card">
                <div className="order-card-head">
                  <strong>Order #{order.id} — {order.customer_name}</strong>
                  <span>${Number(order.total_amount).toFixed(2)}</span>
                </div>

                <p className="order-meta">
                  {order.email} • {order.phone} • {order.payment_method}
                </p>

                <p className="order-meta">
                  {order.address}, {order.city} - {order.postal_code}
                </p>

                <p className="order-items-line">
                  Movies: {order.items.map(i => `${i.title} (x${i.quantity})`).join(', ')}
                </p>

              </div>
            ))}

          </div>
        )}

      </div>
    </section>
  );
}
