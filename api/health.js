import { handleHealthRequest } from '../server/handlers.js';

export default function handler(req, res) {
  handleHealthRequest(req, res);
}
