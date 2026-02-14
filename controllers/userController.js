const db = require('../config/db');

const getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createUser = async (req, res) => {
  const { name, email, age } = req.body;

  // Validar campos requeridos
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'El campo name es requerido y debe ser una cadena válida' });
  }

  if (!email || typeof email !== 'string' || email.trim() === '') {
    return res.status(400).json({ error: 'El campo email es requerido y debe ser una cadena válida' });
  }

  if (!age || typeof age !== 'number' || age <= 0) {
    return res.status(400).json({ error: 'El campo age debe ser un número positivo válido' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO users (name, email, age) VALUES (?, ?, ?)',
      [name.trim(), email.trim().toLowerCase(), age]
    );

    res.status(201).json({
      id: result.insertId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      age
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }
    res.status(500).json({ error: err.message });
  }
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, age } = req.body;

  // Validar que al menos un campo esté presente
  if (name === undefined && email === undefined && age === undefined) {
    return res.status(400).json({
      error: 'Debe proporcionar al menos uno de los siguientes campos: name, email, age'
    });
  }

  try {
    const fields = [];
    const values = [];

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'El campo name debe ser una cadena válida' });
      }
      fields.push('name = ?');
      values.push(name.trim());
    }

    if (email !== undefined) {
      if (typeof email !== 'string' || email.trim() === '') {
        return res.status(400).json({ error: 'El campo email debe ser una cadena válida' });
      }
      fields.push('email = ?');
      values.push(email.trim().toLowerCase());
    }

    if (age !== undefined) {
      if (typeof age !== 'number' || age <= 0) {
        return res.status(400).json({ error: 'El campo age debe ser un número positivo válido' });
      }
      fields.push('age = ?');
      values.push(age);
    }

    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);

    const [result] = await db.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Devolver solo los campos actualizados
    const updatedFields = {};
    if (name !== undefined) updatedFields.name = name.trim();
    if (email !== undefined) updatedFields.email = email.trim().toLowerCase();
    if (age !== undefined) updatedFields.age = age;

    res.json(updatedFields);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }
    res.status(500).json({ error: err.message });
  }
};

const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    res.status(204).send(); // No content
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
