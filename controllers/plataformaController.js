const db = require('../config/db');

const getAllPlataformas = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM plataformas');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getPlataformaById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM plataformas WHERE idplataforma = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Plataforma no encontrado' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
const createPlataforma = async (req, res) => {
  const { nombre, descripcion, idestatus = 1 } = req.body;

  // Validar que el nombre no esté vacío
  if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
    return res.status(400).json({ error: 'El campo nombre es requerido y debe ser una cadena válida' });
  }

  // Validar que idestatus sea 1 o 2 si se proporciona
  if (![1, 2].includes(Number(idestatus))) {
    return res.status(400).json({ error: 'El campo idestatus debe ser 1 (Activo) o 2 (Inactivo)' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO plataformas (nombre, descripcion, idstatus) VALUES (?, ?, ?)',
      [nombre, descripcion || null, idestatus]
    );

    res.status(201).json({
      id: result.insertId,
      nombre,
      descripcion,
      idestatus
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
const updatePlataforma = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, idestatus } = req.body;

  // Validar que al menos un campo esté presente
  if (!nombre && !descripcion && idestatus === undefined) {
    return res.status(400).json({
      error: 'Debe proporcionar al menos uno de los siguientes campos: nombre, descripcion, idestatus'
    });
  }

  try {
    const fields = [];
    const values = [];

    if (nombre !== undefined) {
      fields.push('nombre = ?');
      values.push(nombre);
    }

    if (descripcion !== undefined) {
      fields.push('descripcion = ?');
      values.push(descripcion);
    }

    if (idestatus !== undefined) {
      if (typeof idestatus !== 'number') {
        return res.status(400).json({ error: 'idestatus debe ser un número' });
      }
      fields.push('idstatus = ?');
      values.push(idestatus);
    }

    const sql = `UPDATE plataformas SET ${fields.join(', ')} WHERE idplataforma = ?`;
    values.push(id);

    const [result] = await db.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Plataforma no encontrado' });
    }

    // Devolver solo los campos actualizados
    const updatedFields = {};
    if (nombre !== undefined) updatedFields.nombre = nombre;
    if (descripcion !== undefined) updatedFields.descripcion = descripcion;
    if (idestatus !== undefined) updatedFields.idestatus = Number(idestatus);

    res.json(updatedFields);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
const deletePlataforma = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM plataformas WHERE idplataforma = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Plataforma no encontrado' });
    }
    res.status(204).send(); // No content
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports = { getAllPlataformas, getPlataformaById, createPlataforma, updatePlataforma, deletePlataforma };