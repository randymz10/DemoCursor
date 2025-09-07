import express from 'express';
import pool from '../database/config.js';
import { authenticateToken, authenticateProfessional, authenticatePatient } from '../middleware/auth.js';
import { appointmentValidation } from '../middleware/validation.js';
import moment from 'moment';

const router = express.Router();

// Listar agendamentos
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { professional_id, patient_id, status, date, start_date, end_date } = req.query;
    let query = `
      SELECT a.id, a.appointment_date, a.duration_minutes, a.status, a.notes,
             p.name as professional_name, p.crm as professional_crm,
             s.name as specialty_name,
             pt.name as patient_name, pt.email as patient_email, pt.phone as patient_phone
      FROM appointments a
      JOIN professionals p ON a.professional_id = p.id
      LEFT JOIN specialties s ON p.specialty_id = s.id
      JOIN patients pt ON a.patient_id = pt.id
      WHERE p.is_active = true AND pt.is_active = true
    `;
    const params = [];
    let paramCount = 0;

    // Filtrar por tipo de usuário
    if (req.user.userType === 'professional') {
      paramCount++;
      query += ` AND a.professional_id = $${paramCount}`;
      params.push(req.user.id);
    } else if (req.user.userType === 'patient') {
      paramCount++;
      query += ` AND a.patient_id = $${paramCount}`;
      params.push(req.user.id);
    }

    if (professional_id) {
      paramCount++;
      query += ` AND a.professional_id = $${paramCount}`;
      params.push(professional_id);
    }

    if (patient_id) {
      paramCount++;
      query += ` AND a.patient_id = $${paramCount}`;
      params.push(patient_id);
    }

    if (status) {
      paramCount++;
      query += ` AND a.status = $${paramCount}`;
      params.push(status);
    }

    if (date) {
      paramCount++;
      query += ` AND DATE(a.appointment_date) = $${paramCount}`;
      params.push(date);
    }

    if (start_date && end_date) {
      paramCount++;
      query += ` AND DATE(a.appointment_date) BETWEEN $${paramCount} AND $${paramCount + 1}`;
      params.push(start_date, end_date);
    }

    query += ' ORDER BY a.appointment_date DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar agendamentos:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Buscar agendamento por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT a.id, a.appointment_date, a.duration_minutes, a.status, a.notes,
               p.name as professional_name, p.crm as professional_crm, p.id as professional_id,
               s.name as specialty_name,
               pt.name as patient_name, pt.email as patient_email, pt.phone as patient_phone, pt.id as patient_id
        FROM appointments a
        JOIN professionals p ON a.professional_id = p.id
        LEFT JOIN specialties s ON p.specialty_id = s.id
        JOIN patients pt ON a.patient_id = pt.id
        WHERE a.id = $1 AND p.is_active = true AND pt.is_active = true`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Agendamento não encontrado' });
    }

    const appointment = result.rows[0];

    // Verificar permissão
    if (req.user.userType === 'professional' && appointment.professional_id !== req.user.id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    if (req.user.userType === 'patient' && appointment.patient_id !== req.user.id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    res.json(appointment);
  } catch (error) {
    console.error('Erro ao buscar agendamento:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Criar novo agendamento
router.post('/', authenticateToken, appointmentValidation, async (req, res) => {
  try {
    const { professional_id, patient_id, appointment_date, duration_minutes, notes } = req.body;

    // Verificar se o usuário tem permissão para criar este agendamento
    if (req.user.userType === 'patient' && req.user.id !== patient_id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    if (req.user.userType === 'professional' && req.user.id !== professional_id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    // Verificar se profissional e paciente existem
    const professionalResult = await pool.query(
      'SELECT id FROM professionals WHERE id = $1 AND is_active = true',
      [professional_id]
    );

    if (professionalResult.rows.length === 0) {
      return res.status(404).json({ message: 'Profissional não encontrado' });
    }

    const patientResult = await pool.query(
      'SELECT id FROM patients WHERE id = $1 AND is_active = true',
      [patient_id]
    );

    if (patientResult.rows.length === 0) {
      return res.status(404).json({ message: 'Paciente não encontrado' });
    }

    // Verificar se a data não é no passado
    const appointmentMoment = moment(appointment_date);
    if (appointmentMoment.isBefore(moment(), 'day')) {
      return res.status(400).json({ message: 'Não é possível agendar para datas passadas' });
    }

    // Verificar conflito de horário
    const conflictResult = await pool.query(
      `SELECT id FROM appointments 
       WHERE professional_id = $1 
       AND appointment_date = $2 
       AND status NOT IN ('cancelled', 'no_show')`,
      [professional_id, appointment_date]
    );

    if (conflictResult.rows.length > 0) {
      return res.status(400).json({ message: 'Horário já está ocupado' });
    }

    // Criar agendamento
    const result = await pool.query(
      `INSERT INTO appointments (professional_id, patient_id, appointment_date, duration_minutes, notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, professional_id, patient_id, appointment_date, duration_minutes, status, notes`,
      [professional_id, patient_id, appointment_date, duration_minutes || 60, notes]
    );

    res.status(201).json({
      message: 'Agendamento criado com sucesso',
      appointment: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao criar agendamento:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Atualizar agendamento
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    // Buscar agendamento
    const appointmentResult = await pool.query(
      'SELECT * FROM appointments WHERE id = $1',
      [id]
    );

    if (appointmentResult.rows.length === 0) {
      return res.status(404).json({ message: 'Agendamento não encontrado' });
    }

    const appointment = appointmentResult.rows[0];

    // Verificar permissão
    if (req.user.userType === 'professional' && appointment.professional_id !== req.user.id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    if (req.user.userType === 'patient' && appointment.patient_id !== req.user.id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    // Atualizar agendamento
    const result = await pool.query(
      `UPDATE appointments 
       SET status = COALESCE($1, status), 
           notes = COALESCE($2, notes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, professional_id, patient_id, appointment_date, duration_minutes, status, notes`,
      [status, notes, id]
    );

    res.json({
      message: 'Agendamento atualizado com sucesso',
      appointment: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar agendamento:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Cancelar agendamento
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar agendamento
    const appointmentResult = await pool.query(
      'SELECT * FROM appointments WHERE id = $1',
      [id]
    );

    if (appointmentResult.rows.length === 0) {
      return res.status(404).json({ message: 'Agendamento não encontrado' });
    }

    const appointment = appointmentResult.rows[0];

    // Verificar permissão
    if (req.user.userType === 'professional' && appointment.professional_id !== req.user.id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    if (req.user.userType === 'patient' && appointment.patient_id !== req.user.id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }

    // Verificar se pode ser cancelado
    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
      return res.status(400).json({ message: 'Agendamento não pode ser cancelado' });
    }

    // Cancelar agendamento
    await pool.query(
      'UPDATE appointments SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['cancelled', id]
    );

    res.json({ message: 'Agendamento cancelado com sucesso' });
  } catch (error) {
    console.error('Erro ao cancelar agendamento:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Buscar horários disponíveis
router.get('/available-slots/:professional_id', async (req, res) => {
  try {
    const { professional_id } = req.params;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Data é obrigatória' });
    }

    // Verificar se profissional existe
    const professionalResult = await pool.query(
      'SELECT id FROM professionals WHERE id = $1 AND is_active = true',
      [professional_id]
    );

    if (professionalResult.rows.length === 0) {
      return res.status(404).json({ message: 'Profissional não encontrado' });
    }

    // Buscar agendamentos do dia
    const appointmentsResult = await pool.query(
      `SELECT appointment_date, duration_minutes 
       FROM appointments 
       WHERE professional_id = $1 
       AND DATE(appointment_date) = $2 
       AND status NOT IN ('cancelled', 'no_show')
       ORDER BY appointment_date`,
      [professional_id, date]
    );

    // Gerar horários disponíveis (8h às 18h, intervalos de 1 hora)
    const availableSlots = [];
    const startHour = 8;
    const endHour = 18;
    const slotDuration = 60; // minutos

    for (let hour = startHour; hour < endHour; hour++) {
      const slotTime = moment(date).hour(hour).minute(0).second(0);
      const slotEnd = moment(slotTime).add(slotDuration, 'minutes');

      // Verificar se há conflito
      let hasConflict = false;
      for (const appointment of appointmentsResult.rows) {
        const appointmentStart = moment(appointment.appointment_date);
        const appointmentEnd = moment(appointmentStart).add(appointment.duration_minutes, 'minutes');

        if (slotTime.isBefore(appointmentEnd) && slotEnd.isAfter(appointmentStart)) {
          hasConflict = true;
          break;
        }
      }

      if (!hasConflict) {
        availableSlots.push({
          time: slotTime.format('HH:mm'),
          datetime: slotTime.toISOString()
        });
      }
    }

    res.json(availableSlots);
  } catch (error) {
    console.error('Erro ao buscar horários disponíveis:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router; 