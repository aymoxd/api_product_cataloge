const express = require('express');

const app = express();

// Permet de lire le JSON envoyé par le client
app.use(express.json());

// Route de test
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});







module.exports = app;