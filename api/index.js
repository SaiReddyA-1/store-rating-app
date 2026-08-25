// Vercel serverless entry point.
//
// An Express app is already a (req, res) handler, which is exactly what the
// Vercel Node runtime expects, so the app object can be exported directly.
// vercel.json rewrites every /api/* request into this one function and Express
// handles the routing from there.
//
// Locally this file is unused. backend/src/server.js is the dev entry point and
// both import the identical app from backend/src/app.js.
import app from '../backend/src/app.js';

export default app;
