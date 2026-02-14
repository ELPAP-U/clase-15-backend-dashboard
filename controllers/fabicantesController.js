const db = require('../config/db');

const getAllFabricantes = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT *, fabricantes.nombre as nombre, estatus.nombre as ne FROM `fabricantes` INNER JOIN  estatus on fabricantes.idstatus = estatus.idestatus;');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createFabricante = async (req, res) => {
  const { nombre, descripcion, idstatus = 1, paisdeorigen } = req.body;

  // Validar campos requeridos
  if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
    return res.status(400).json({ error: 'El campo nombre es requerido y debe ser una cadena válida' });
  }
  
  if (!paisdeorigen || typeof paisdeorigen !== 'string' || paisdeorigen.trim() === '') {
    return res.status(400).json({ error: 'El campo paisdeorigen es requerido y debe ser una cadena válida' });
  }

  // Validar que idestatus sea 1 o 2 si se proporciona
  if (![1, 2].includes(Number(idstatus))) {
    return res.status(400).json({ error: 'El campo idestatus debe ser 1 (Activo) o 2 (Inactivo)' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO fabricantes (nombre, descripcion, idstatus, paisdeorigen) VALUES (?, ?, ?, ?)',
      [nombre.trim(), descripcion || null, idstatus, paisdeorigen.trim()]
    );

    res.status(201).json({
      id: result.insertId,
      nombre,
      descripcion,
      idstatus,
      paisdeorigen
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'El nombre del fabricante ya existe' });
    }
    res.status(500).json({ error: err.message });
  }
};

const updateFabricante = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, idstatus, paisdeorigen } = req.body;

  // Validar que al menos un campo esté presente
  if (nombre === undefined && descripcion === undefined && idstatus === undefined && paisdeorigen === undefined) {
    return res.status(400).json({
      error: 'Debe proporcionar al menos uno de los siguientes campos: nombre, descripcion, idstatus, paisdeorigen'
    });
  }

  try {
    const fields = [];
    const values = [];

    if (nombre !== undefined) {
      if (typeof nombre !== 'string' || nombre.trim() === '') {
        return res.status(400).json({ error: 'El campo nombre debe ser una cadena válida' });
      }
      fields.push('nombre = ?');
      values.push(nombre.trim());
    }

    if (descripcion !== undefined) {
      fields.push('descripcion = ?');
      values.push(descripcion);
    }

    if (idstatus !== undefined) {
      if (![1, 2].includes(Number(idstatus))) {
        return res.status(400).json({ error: 'El campo idestatus debe ser 1 (Activo) o 2 (Inactivo)' });
      }
      fields.push('idstatus = ?');
      values.push(idstatus);
    }

    if (paisdeorigen !== undefined) {
      if (typeof paisdeorigen !== 'string' || paisdeorigen.trim() === '') {
        return res.status(400).json({ error: 'El campo paisdeorigen debe ser una cadena válida' });
      }
      fields.push('paisdeorigen = ?');
      values.push(paisdeorigen.trim());
    }

    const sql = `UPDATE fabricantes SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);

    const [result] = await db.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Fabricante no encontrado' });
    }

    // Devolver solo los campos actualizados
    const updatedFields = {};
    if (nombre !== undefined) updatedFields.nombre = nombre.trim();
    if (descripcion !== undefined) updatedFields.descripcion = descripcion;
    if (idstatus !== undefined) updatedFields.idstatus = Number(idstatus);
    if (paisdeorigen !== undefined) updatedFields.paisdeorigen = paisdeorigen.trim();

    res.json(updatedFields);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'El nombre del fabricante ya existe' });
    }
    res.status(500).json({ error: err.message });
  }
};

const deleteFabricante = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM fabricantes WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Fabricante no encontrado' });
    }
    res.status(204).send(); // No content
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getFabricanteById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM fabricantes WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Fabricante no encontrado' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAllFabricantes,
  getFabricanteById,
  createFabricante,
  updateFabricante,
  deleteFabricante
};
