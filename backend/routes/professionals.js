import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../database/config.js';
import { authenticateToken, authenticateProfessional } from '../middleware/auth.js';
import { professionalValidation } from '../middleware/validation.js';

const router = express.Router();

// Listar todos os profissionais
router.get('/', async (req, res) => {
  try {
    const { specialty_id, search } = req.query;
    let query = `
      SELECT p.id, p.name, p.email, p.crm, p.phone, p.address, p.is_active, 
             s.name as specialty_name, s.description as specialty_description
      FROM professionals p
      LEFT JOIN specialties s ON p.specialty_id = s.id
      WHERE p.is_active = true
    `;
    const params = [];
    let paramCount = 0;

    if (specialty_id) {
      paramCount++;
      query += ` AND p.specialty_id = $${paramCount}`;
      params.push(specialty_id);
    }

    if (search) {
      paramCount++;
      query += ` AND (p.name ILIKE $${paramCount} OR p.crm ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    query += ' ORDER BY p.name';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar profissionais:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Buscar profissional por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT p.id, p.name, p.email, p.crm, p.phone, p.address, p.is_active,
              s.name as specialty_name, s.description as specialty_description
       FROM professionals p
       LEFT JOIN specialties s ON p.specialty_id = s.id
       WHERE p.id = $1 AND p.is_active = true`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Profissional não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar profissional:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Criar novo profissional
router.post('/', professionalValidation, async (req, res) => {
  try {
    const { name, email, password, crm, specialty_id, phone, address } = req.body;

    // Verificar se email já existe
    const existingEmail = await pool.query(
      'SELECT id FROM professionals WHERE email = $1',
      [email]
    );

    if (existingEmail.rows.length > 0) {
      return res.status(400).json({ message: 'Email já cadastrado' });
    }

    // Verificar se CRM já existe
    const existingCrm = await pool.query(
      'SELECT id FROM professionals WHERE crm = $1',
      [crm]
    );

    if (existingCrm.rows.length > 0) {
      return res.status(400).json({ message: 'CRM já cadastrado' });
    }

    // Hash da senha
    const passwordHash = await bcrypt.hash(password, 10);

    // Inserir profissional
    const result = await pool.query(
      `INSERT INTO professionals (name, email, password_hash, crm, specialty_id, phone, address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, email, crm, specialty_id, phone, address`,
      [name, email, passwordHash, crm, specialty_id, phone, address]
    );

    res.status(201).json({
      message: 'Profissional criado com sucesso',
      professional: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao criar profissional:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Atualizar profissional
router.put('/:id', authenticateToken, authenticateProfessional, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, address } = req.body;

    // Verificar se o profissional está atualizando seus próprios dados
    if (req.user.id !== parseInt(id)) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      `UPDATE professionals 
       SET name = COALESCE($1, name), 
           phone = COALESCE($2, phone), 
           address = COALESCE($3, address),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND is_active = true
       RETURNING id, name, email, crm, specialty_id, phone, address`,
      [name, phone, address, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Profissional não encontrado' });
    }

    res.json({
      message: 'Profissional atualizado com sucesso',
      professional: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar profissional:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Desativar profissional
router.delete('/:id', authenticateToken, authenticateProfessional, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se o profissional está desativando sua própria conta
    if (req.user.id !== parseInt(id)) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      'UPDATE professionals SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Profissional não encontrado' });
    }

    res.json({ message: 'Profissional desativado com sucesso' });
  } catch (error) {
    console.error('Erro ao desativar profissional:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Buscar agenda do profissional
router.get('/:id/schedule', async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    let query = `
      SELECT a.id, a.appointment_date, a.duration_minutes, a.status, a.notes,
             p.name as patient_name, p.email as patient_email, p.phone as patient_phone
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      WHERE a.professional_id = $1 AND p.is_active = true
    `;
    const params = [id];

    if (date) {
      query += ` AND DATE(a.appointment_date) = $2`;
      params.push(date);
    }

    query += ' ORDER BY a.appointment_date';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar agenda:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router; 