import { app } from './_bundle.mjs';

export default function handler(req, res) {
  return app(req, res);
}
