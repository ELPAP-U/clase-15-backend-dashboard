const db = require('../config/db');

const getAllJuegos = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT *,juegos.nombre as nb,estatus.nombre as es,generos.nombre as gn,fabricantes.nombre as fb FROM `juegos` INNER JOIN estatus on juegos.idestatus = estatus.idestatus INNER JOIN generos on juegos.idgenero = generos.idgenero INNER JOIN fabricantes on juegos.idfabricante = fabricantes.id;');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createJuego = async (req, res) => {
  const { nombre, descripcion, idestatus = 1, idgenero, fechapublicacion, precio, valoracion, imagen } = req.body;

  // Validar campos requeridos
  if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
    return res.status(400).json({ error: 'El campo nombre es requerido y debe ser una cadena válida' });
  }
  
  if (!imagen || typeof imagen !== 'string' || imagen.trim() === '') {
    return res.status(400).json({ error: 'El campo imagen es requerido y debe ser una cadena válida' });
  }

  // Validar que idestatus sea 1 o 2 si se proporciona
  if (![1, 2].includes(Number(idestatus))) {
    return res.status(400).json({ error: 'El campo idestatus debe ser 1 (Activo) o 2 (Inactivo)' });
  }

  // Validar idgenero si se proporciona
  if (idgenero && (typeof idgenero !== 'number' || idgenero <= 0)) {
    return res.status(400).json({ error: 'El campo idgenero debe ser un número positivo válido' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO juegos (nombre, descripcion, idestatus, idgenero, fechapublicacion, precio, valoracion, imagen) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [nombre.trim(), descripcion || null, idestatus, idgenero || null, fechapublicacion || null, precio || null, valoracion || null, imagen.trim()]
    );

    res.status(201).json({
      id: result.insertId,
      nombre,
      descripcion,
      idestatus,
      idgenero,
      fechapublicacion,
      precio,
      valoracion,
      imagen
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateJuego = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, idestatus, idgenero, fechapublicacion, precio, valoracion, imagen } = req.body;

  // Validar que al menos un campo esté presente
  if (!nombre && !descripcion && idestatus === undefined && idgenero === undefined && 
      fechapublicacion === undefined && precio === undefined && valoracion === undefined && imagen === undefined) {
    return res.status(400).json({
      error: 'Debe proporcionar al menos uno de los siguientes campos: nombre, descripcion, idestatus, idgenero, fechapublicacion, precio, valoracion, imagen'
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

    if (idestatus !== undefined) {
      if (![1, 2].includes(Number(idestatus))) {
        return res.status(400).json({ error: 'El campo idestatus debe ser 1 (Activo) o 2 (Inactivo)' });
      }
      fields.push('idestatus = ?');
      values.push(idestatus);
    }

    if (idgenero !== undefined) {
      if (typeof idgenero !== 'number' || idgenero <= 0) {
        return res.status(400).json({ error: 'El campo idgenero debe ser un número positivo válido' });
      }
      fields.push('idgenero = ?');
      values.push(idgenero);
    }

    if (fechapublicacion !== undefined) {
      fields.push('fechapublicacion = ?');
      values.push(fechapublicacion);
    }

    if (precio !== undefined) {
      fields.push('precio = ?');
      values.push(precio);
    }

    if (valoracion !== undefined) {
      fields.push('valoracion = ?');
      values.push(valoracion);
    }

    if (imagen !== undefined) {
      if (typeof imagen !== 'string' || imagen.trim() === '') {
        return res.status(400).json({ error: 'El campo imagen debe ser una cadena válida' });
      }
      fields.push('imagen = ?');
      values.push(imagen.trim());
    }

    const sql = `UPDATE juegos SET ${fields.join(', ')} WHERE idjuego = ?`;
    values.push(id);

    const [result] = await db.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Juego no encontrado' });
    }

    // Devolver solo los campos actualizados
    const updatedFields = {};
    if (nombre !== undefined) updatedFields.nombre = nombre.trim();
    if (descripcion !== undefined) updatedFields.descripcion = descripcion;
    if (idestatus !== undefined) updatedFields.idestatus = Number(idestatus);
    if (idgenero !== undefined) updatedFields.idgenero = idgenero;
    if (fechapublicacion !== undefined) updatedFields.fechapublicacion = fechapublicacion;
    if (precio !== undefined) updatedFields.precio = precio;
    if (valoracion !== undefined) updatedFields.valoracion = valoracion;
    if (imagen !== undefined) updatedFields.imagen = imagen.trim();

    res.json(updatedFields);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteJuego = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM juegos WHERE idjuego = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Juego no encontrado' });
    }
    res.status(204).send(); // No content
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getJuegoById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM juegos WHERE idjuego = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Juego no encontrado' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAllJuegos,
  getJuegoById, 
  createJuego,
  updateJuego,
  deleteJuego
};
