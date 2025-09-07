import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../database/config.js';
import { authenticateToken, authenticatePatient } from '../middleware/auth.js';
import { patientValidation } from '../middleware/validation.js';

const router = express.Router();

// Listar todos os pacientes (apenas para profissionais)
router.get('/', authenticateToken, authenticatePatient, async (req, res) => {
  try {
    const { search } = req.query;
    let query = `
      SELECT id, name, email, cpf, phone, address, birth_date, gender, is_active
      FROM patients
      WHERE is_active = true
    `;
    const params = [];

    if (search) {
      query += ` AND (name ILIKE $1 OR email ILIKE $1 OR cpf ILIKE $1)`;
      params.push(`%${search}%`);
    }

    query += ' ORDER BY name';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar pacientes:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Buscar paciente por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se o usuário tem permissão para ver este paciente
    if (req.user.userType === 'patient' && req.user.id !== parseInt(id)) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      'SELECT id, name, email, cpf, phone, address, birth_date, gender, is_active FROM patients WHERE id = $1 AND is_active = true',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente não encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar paciente:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Criar novo paciente
router.post('/', patientValidation, async (req, res) => {
  try {
    const { name, email, password, cpf, phone, address, birth_date, gender } = req.body;

    // Verificar se email já existe
    const existingEmail = await pool.query(
      'SELECT id FROM patients WHERE email = $1',
      [email]
    );

    if (existingEmail.rows.length > 0) {
      return res.status(400).json({ message: 'Email já cadastrado' });
    }

    // Verificar se CPF já existe
    const existingCpf = await pool.query(
      'SELECT id FROM patients WHERE cpf = $1',
      [cpf]
    );

    if (existingCpf.rows.length > 0) {
      return res.status(400).json({ message: 'CPF já cadastrado' });
    }

    // Hash da senha
    const passwordHash = await bcrypt.hash(password, 10);

    // Inserir paciente
    const result = await pool.query(
      `INSERT INTO patients (name, email, password_hash, cpf, phone, address, birth_date, gender)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, email, cpf, phone, address, birth_date, gender`,
      [name, email, passwordHash, cpf, phone, address, birth_date, gender]
    );

    res.status(201).json({
      message: 'Paciente criado com sucesso',
      patient: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao criar paciente:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Atualizar paciente
router.put('/:id', authenticateToken, authenticatePatient, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, address } = req.body;

    // Verificar se o paciente está atualizando seus próprios dados
    if (req.user.id !== parseInt(id)) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      `UPDATE patients 
       SET name = COALESCE($1, name), 
           phone = COALESCE($2, phone), 
           address = COALESCE($3, address),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND is_active = true
       RETURNING id, name, email, cpf, phone, address, birth_date, gender`,
      [name, phone, address, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente não encontrado' });
    }

    res.json({
      message: 'Paciente atualizado com sucesso',
      patient: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar paciente:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Desativar paciente
router.delete('/:id', authenticateToken, authenticatePatient, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se o paciente está desativando sua própria conta
    if (req.user.id !== parseInt(id)) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      'UPDATE patients SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente não encontrado' });
    }

    res.json({ message: 'Paciente desativado com sucesso' });
  } catch (error) {
    console.error('Erro ao desativar paciente:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Buscar histórico de agendamentos do paciente
router.get('/:id/appointments', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se o usuário tem permissão para ver este paciente
    if (req.user.userType === 'patient' && req.user.id !== parseInt(id)) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    const result = await pool.query(
      `SELECT a.id, a.appointment_date, a.duration_minutes, a.status, a.notes,
               p.name as professional_name, p.crm as professional_crm,
               s.name as specialty_name
        FROM appointments a
        JOIN professionals p ON a.professional_id = p.id
        LEFT JOIN specialties s ON p.specialty_id = s.id
        WHERE a.patient_id = $1 AND p.is_active = true
        ORDER BY a.appointment_date DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar histórico de agendamentos:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router; 