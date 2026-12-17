const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, (error) => {
  // Express 5 also calls this function when the port is already taken
  if (error) throw error;
  console.log(`Portfolio API is running at http://localhost:${PORT}`);
});
