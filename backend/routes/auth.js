import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../database/config.js';
import { loginValidation } from '../middleware/validation.js';

const router = express.Router();

// Login para profissionais
router.post('/professional/login', loginValidation, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar profissional
    const result = await pool.query(
      `SELECT p.*, s.name as specialty_name 
       FROM professionals p 
       LEFT JOIN specialties s ON p.specialty_id = s.id 
       WHERE p.email = $1 AND p.is_active = true`,
      [email]
    );

    const professional = result.rows[0];

    if (!professional) {
      return res.status(401).json({ message: 'Email ou senha inválidos' });
    }

    // Verificar senha
    const isValidPassword = await bcrypt.compare(password, professional.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Email ou senha inválidos' });
    }

    // Gerar token JWT
    const token = jwt.sign(
      {
        userId: professional.id,
        userType: 'professional',
        email: professional.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remover senha do response
    delete professional.password_hash;

    res.json({
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: professional.id,
        name: professional.name,
        email: professional.email,
        crm: professional.crm,
        specialty: professional.specialty_name,
        phone: professional.phone,
        userType: 'professional'
      }
    });
  } catch (error) {
    console.error('Erro no login do profissional:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Login para pacientes
router.post('/patient/login', loginValidation, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar paciente
    const result = await pool.query(
      'SELECT * FROM patients WHERE email = $1 AND is_active = true',
      [email]
    );

    const patient = result.rows[0];

    if (!patient) {
      return res.status(401).json({ message: 'Email ou senha inválidos' });
    }

    // Verificar senha
    const isValidPassword = await bcrypt.compare(password, patient.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Email ou senha inválidos' });
    }

    // Gerar token JWT
    const token = jwt.sign(
      {
        userId: patient.id,
        userType: 'patient',
        email: patient.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remover senha do response
    delete patient.password_hash;

    res.json({
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: patient.id,
        name: patient.name,
        email: patient.email,
        cpf: patient.cpf,
        phone: patient.phone,
        birth_date: patient.birth_date,
        gender: patient.gender,
        userType: 'patient'
      }
    });
  } catch (error) {
    console.error('Erro no login do paciente:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Verificar token
router.get('/verify', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Token não fornecido' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    let user;
    if (decoded.userType === 'professional') {
      const result = await pool.query(
        `SELECT p.*, s.name as specialty_name 
         FROM professionals p 
         LEFT JOIN specialties s ON p.specialty_id = s.id 
         WHERE p.id = $1 AND p.is_active = true`,
        [decoded.userId]
      );
      user = result.rows[0];
    } else if (decoded.userType === 'patient') {
      const result = await pool.query(
        'SELECT * FROM patients WHERE id = $1 AND is_active = true',
        [decoded.userId]
      );
      user = result.rows[0];
    }

    if (!user) {
      return res.status(401).json({ message: 'Usuário não encontrado' });
    }

    delete user.password_hash;

    res.json({
      valid: true,
      user: {
        ...user,
        userType: decoded.userType
      }
    });
  } catch (error) {
    res.status(401).json({ message: 'Token inválido' });
  }
});

export default router; 