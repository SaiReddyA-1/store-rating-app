import app from './app.js';

// Local development entry point only. On Vercel the app is exported as a
// serverless function from api/index.js and this file is never executed.
//
// API_PORT rather than PORT: the Vite dev server and various tool harnesses
// both claim PORT, and the API sharing that value would collide with the
// frontend on 5173.
const PORT = process.env.API_PORT || 5000;

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
