import { handleOrdersRequest } from '../server/handlers.js';

export default async function handler(req, res) {
  await handleOrdersRequest(req, res);
}
