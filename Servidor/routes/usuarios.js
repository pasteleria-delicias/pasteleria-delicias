const express = require('express');
const router = express.Router();

const Usuario = require('../models/Usuario');
const Role = require('../models/Roles');

// REGISTRO
router.post('/registro', async (req, res) => {
  try {
    const { nombre, correo, password } = req.body;

    if (!nombre || !correo || !password) {
      return res.status(400).json({
        error: 'Completa todos los campos'
      });
    }

    const existe = await Usuario.findOne({ correo });

    if (existe) {
      return res.status(400).json({
        error: 'El correo ya está registrado'
      });
    }

    // Buscar el rol de Cliente
    const rolCliente = await Role.findOne({ nombre: 'Cliente' });

    if (!rolCliente) {
      return res.status(500).json({
        error: 'No existe el rol Cliente en la base de datos'
      });
    }

    const nuevoUsuario = new Usuario({
      nombre,
      correo,
      password,
      rol: rolCliente._id
    });

    await nuevoUsuario.save();

    res.status(201).json({
      mensaje: 'Registro exitoso'
    });

  } catch (error) {
    console.error('ERROR REGISTRO:', error.message);
    res.status(500).json({
      error: 'Error al registrar usuario'
    });
  }
});

// INICIO DE SESIÓN
router.post('/login', async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({
        error: 'Ingresa correo y contraseña'
      });
    }

    const usuario = await Usuario.findOne({ correo });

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

    const usuarioCompleto = await Usuario
      .findById(usuario._id)
      .populate('rol');

    if (!usuarioCompleto.rol) {
      return res.status(500).json({
        error: 'El usuario no tiene un rol asignado'
      });
    }

    res.status(200).json({
      mensaje: 'Bienvenido ' + usuario.nombre,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuarioCompleto.rol.nombre
    });

  } catch (error) {
    console.error('ERROR LOGIN:', error.message);
    res.status(500).json({
      error: 'Error interno del servidor'
    });
  }
});

module.exports = router;