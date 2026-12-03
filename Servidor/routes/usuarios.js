const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');

// RUTA DE REGISTRO (La dejamos funcionando bien)
router.post('/registro', async (req, res) => {
  try {
    const { nombre, correo, password } = req.body;
    console.log('📩 Datos recibidos:', { nombre, correo });

    const existe = await Usuario.findOne({ correo });
    if (existe) {
      console.log('⚠️ Correo ya existe');
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    const nuevoUsuario = new Usuario({ nombre, correo, password });
    await nuevoUsuario.save();
    console.log('✅ Usuario guardado:', nombre);
    
    res.status(201).json({ mensaje: 'Registro exitoso' });
  } catch (error) {
    console.error('❌ ERROR REAL:', error.message);
    res.status(500).json({ error: 'Error: ' + error.message });
  }
});

// RUTA DE LOGIN (Modificada para responder JSON)
router.post('/login', async (req, res) => {
  try {
    const { correo, password } = req.body;
    console.log('🔑 Intento de login:', correo);

    const usuario = await Usuario.findOne({ correo });
    if (!usuario) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    const passwordCorrecto = await usuario.compararPassword(password);
    if (!passwordCorrecto) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    // Aquí enviamos los datos que tu HTML necesita (mensaje, nombre y rol)
    res.status(200).json({ 
      mensaje: '✅ Bienvenido ' + usuario.nombre,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: "Administrador" // Le ponemos Administrador por defecto para que te deje pasar
    });
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;