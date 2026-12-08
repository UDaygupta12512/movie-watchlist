import { MongoClient } from 'mongodb';

let clientPromise;

export function hasValidMongoUri() {
  const uri = String(process.env.MONGODB_URI || '').trim();
  return Boolean(uri) && !uri.includes('cluster0.xxxxx.mongodb.net') && !uri.includes('<db_password>');
}

async function getCollection() {
  if (!clientPromise) {
    const uri = String(process.env.MONGODB_URI || '').trim();
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    clientPromise = client.connect().catch(err => {
      clientPromise = null;
      throw err;
    });
  }
  const client = await clientPromise;
  return client.db().collection('orders');
}

export async function createOrder({ customer, items }) {
  
  const col = await getCollection();
  
  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const doc = {
    customer_name: customer.name.trim(),
    email: customer.email.trim(),
    phone: customer.phone.trim(),
    address: customer.address.trim(),
    city: customer.city.trim(),
    postal_code: customer.postalCode.trim(),
    payment_method: customer.paymentMethod.trim(),
    total_amount: Math.round(totalAmount * 100) / 100,
    created_at: new Date().toISOString(),
    items: items.map(item => ({
      imdb_id: String(item.imdbID),
      title: String(item.Title),
      year: String(item.Year || ''),
      poster: String(item.Poster || 'N/A'),
      price: Number(item.price),
      quantity: Number(item.quantity),
    })),
  };

  const result = await col.insertOne(doc);
  return { id: result.insertedId.toString(), ...doc };
}

export async function listOrders() {
  const col = await getCollection();
  const docs = await col.find().sort({ created_at: -1 }).toArray();
  return docs.map(({ _id, ...rest }) => ({
    id: _id.toString(),
    ...rest,
  }));
}
