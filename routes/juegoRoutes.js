const express = require('express');
const router = express.Router();

const {
  getAllJuegos,
  getJuegoById,
  createJuego,
  updateJuego,
  deleteJuego
} = require('../controllers/juegoController');

// Ruta para obtener todos los juegos
router.get('/juegos', getAllJuegos);

// Ruta para obtener un juego por ID
router.get('/juegos/:id', getJuegoById);

// Ruta para crear un nuevo juego
router.post('/juegos', createJuego);

// Ruta para actualizar un juego por ID
router.put('/juegos/:id', updateJuego);

// Ruta para eliminar un juego por ID
router.delete('/juegos/:id', deleteJuego);

module.exports = router;
