import { createOrder, hasValidMongoUri, listOrders } from './mongoDb.js';

import { validateCustomer } from '../shared/orderValidation.js';

export function sendJson(res, status, data) {

  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));

}

async function readJsonBody(req) {


  // Vercel's Node runtime pre-parses req.body before invoking the handler.
  if (req.body !== undefined) 
    {


    if (typeof req.body === 'string') {

      try 
      {
        return req.body ? JSON.parse(req.body) : {};

      } 
      
      catch 

      {
        throw new Error('Invalid JSON body');
      }

    }

    if (Buffer.isBuffer(req.body)) 
      
      {
      try
       {
        const text = req.body.toString('utf8');
        return text ? JSON.parse(text) : {};

      }
      
      catch 
      
      {
        throw new Error('Invalid JSON body');
      }

    }

    return req.body || {};

  }

  return new Promise((resolve, reject) => {
    let body = '';


    req.on('data', chunk => {

      body += chunk;

      if (body.length > 1024 * 1024)
         {

        reject(new Error('Request body too large'));
      }

    });

    req.on('end', () => {
      try 
      
      {
        const data = body ? JSON.parse(body) : {};
        resolve(data);


      }
      
      catch 
      
      {
        reject(new Error('Invalid JSON body'));
      }

    });

    req.on('error', reject);
  });


}

function validateOrderPayload(body) 

{

  const customer = body?.customer || {};

  const items = Array.isArray(body?.items) ? body.items : [];

  const customerError = validateCustomer(customer);
  if (customerError)

     {

    return customerError;
  }

  if (items.length === 0) 
    
    {
    return 'Cart is empty';


  }

  for (const item of items) 
    
    {

    if (!item?.imdbID || !item?.Title) 
      
      {

      return 'Invalid movie item in cart';


    }
    const price = Number(item?.price);

    const qty = Number(item?.quantity);

    if (!Number.isFinite(price) || price <= 0 || !Number.isInteger(qty) || qty <= 0) 
      
      {
      return 'Invalid item price or quantity';

    }

  }

  return null;
}

export function handleHealthRequest(req, res) {
  if (req.method === 'OPTIONS') 
    {
    sendJson(res, 204, {});
    return;
  }

  if (req.method !== 'GET') 
    
    {

    sendJson(res, 405, { error: 'Method not allowed' });

    return;
  }

  sendJson(res, 200, {
    ok: true,
    mongodb: hasValidMongoUri(),
  });
}

export async function handleOrdersRequest(req, res) 
{

  if (req.method === 'OPTIONS')

     {
    sendJson(res, 204, {});


    return;


  }


  if (!hasValidMongoUri()) 

    {
    sendJson(res, 500, {
      error: 'MONGODB_URI is missing or invalid in environment variables',
    });
    return;
  }

  if (req.method === 'GET')

     {

    try 

     {
      const orders = await listOrders();
      
      sendJson(res, 200, { orders });
    } 
    
    catch (err) 
    
    {

      sendJson(res, 500, { error: err.message || 'Failed to read orders' });

    }
    return;

  }

  if (req.method === 'POST') {
    try

     {
      const body = await readJsonBody(req);

      const validationError = validateOrderPayload(body);
      if (validationError)

         {

        sendJson(res, 400, { error: validationError });
        return;

      }

      const order = await createOrder(body);

      sendJson(res, 201, { order });
    } 
    
    catch (err)
     {

      sendJson(res, 400, { error: err.message || 'Failed to save order' });
    }


    return;
  }

  sendJson(res, 405, { error: 'Method not allowed' });
}
