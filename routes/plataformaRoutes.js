const express = require('express');
const { getAllPlataformas, getPlataformaById, createPlataforma, updatePlataforma, deletePlataforma } = require('../controllers/plataformaController');

const router = express.Router();

router.get('/plataformas', getAllPlataformas);
router.get('/plataformas/:id', getPlataformaById);
router.post('/plataformas', createPlataforma);
router.put('/plataformas/:id', updatePlataforma);
router.delete('/plataformas/:id', deletePlataforma);
module.exports = router;