const express = require('express');
const router = express.Router();

const Usuario = require('../models/Usuario');
const Role = require('../models/Role');

// ==========================================
// REGISTRO DE CLIENTES
// ==========================================
router.post('/registro', async (req, res) => {
  try {
    const { nombre, correo, password } = req.body;

    if (!nombre || !correo || !password) {
      return res.status(400).json({
        error: 'Completa todos los campos'
      });
    }

    const correoNormalizado = correo.trim().toLowerCase();

    const existe = await Usuario.findOne({
      correo: correoNormalizado
    });

    if (existe) {
      return res.status(400).json({
        error: 'El correo ya está registrado'
      });
    }

    // Buscar el rol Cliente
    let rolCliente = await Role.findOne({
      nombre: 'Cliente'
    });

    // Si no existe, crearlo
    if (!rolCliente) {
      rolCliente = await Role.create({
        nombre: 'Cliente',
        descripcion: 'Usuario cliente de la pastelería'
      });
    }

    // Crear usuario con rol Cliente
    const nuevoUsuario = new Usuario({
      nombre: nombre.trim(),
      correo: correoNormalizado,
      password,
      rol: rolCliente._id
    });

    await nuevoUsuario.save();

    return res.status(201).json({
      mensaje: 'Registro exitoso'
    });

  } catch (error) {
    console.error('Error en registro:', error.message);

    return res.status(500).json({
      error: 'No se pudo completar el registro'
    });
  }
});

// ==========================================
// INICIO DE SESIÓN
// ==========================================
router.post('/login', async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({
        error: 'Completa todos los campos'
      });
    }

    const correoNormalizado = correo.trim().toLowerCase();

    const usuario = await Usuario.findOne({
      correo: correoNormalizado
    }).populate('rol');

    if (!usuario) {
      return res.status(401).json({
        error: 'Correo o contraseña incorrectos'
      });
    }

    const passwordCorrecto =
      await usuario.compararPassword(password);

    if (!passwordCorrecto) {
      return res.status(401).json({
        error: 'Correo o contraseña incorrectos'
      });
    }

    if (!usuario.rol) {
      return res.status(403).json({
        error: 'La cuenta no tiene un rol asignado'
      });
    }

    // Devolver el rol real guardado en MongoDB
    return res.status(200).json({
      mensaje: 'Bienvenido ' + usuario.nombre,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol.nombre
    });

  } catch (error) {
    console.error('Error en login:', error.message);

    return res.status(500).json({
      error: 'Error interno del servidor'
    });
  }
});

module.exports = router;