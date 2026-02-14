const express = require('express');
const { getAllFabricantes, getFabricanteById, createFabricante, updateFabricante, deleteFabricante } = require('../controllers/fabicantesController');
const router = express.Router();



// Ruta para obtener todos los géneros
router.get('/fabricantes', getAllFabricantes);

// Ruta para obtener un género por ID 👇
router.get('/fabricantes/:id', getFabricanteById);

// Ruta para crear un nuevo género
router.post('/fabricantes', createFabricante);

// Ruta para actualizar un género por ID
router.put('/fabricantes/:id', updateFabricante);

// Ruta para eliminar un género por ID
router.delete('/fabricantes/:id', deleteFabricante);

module.exports = router;