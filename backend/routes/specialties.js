import express from 'express';
import pool from '../database/config.js';
import { specialtyValidation } from '../middleware/validation.js';

const router = express.Router();

// Listar todas as especialidades
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, description, created_at FROM specialties ORDER BY name'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar especialidades:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Buscar especialidade por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT id, name, description, created_at FROM specialties WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Especialidade não encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar especialidade:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Criar nova especialidade
router.post('/', specialtyValidation, async (req, res) => {
  try {
    const { name, description } = req.body;

    // Verificar se especialidade já existe
    const existingResult = await pool.query(
      'SELECT id FROM specialties WHERE name = $1',
      [name]
    );

    if (existingResult.rows.length > 0) {
      return res.status(400).json({ message: 'Especialidade já existe' });
    }

    const result = await pool.query(
      'INSERT INTO specialties (name, description) VALUES ($1, $2) RETURNING id, name, description',
      [name, description]
    );

    res.status(201).json({
      message: 'Especialidade criada com sucesso',
      specialty: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao criar especialidade:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Atualizar especialidade
router.put('/:id', specialtyValidation, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    // Verificar se especialidade existe
    const existingResult = await pool.query(
      'SELECT id FROM specialties WHERE id = $1',
      [id]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Especialidade não encontrada' });
    }

    // Verificar se novo nome já existe (se estiver sendo alterado)
    if (name) {
      const nameConflictResult = await pool.query(
        'SELECT id FROM specialties WHERE name = $1 AND id != $2',
        [name, id]
      );

      if (nameConflictResult.rows.length > 0) {
        return res.status(400).json({ message: 'Nome de especialidade já existe' });
      }
    }

    const result = await pool.query(
      `UPDATE specialties 
       SET name = COALESCE($1, name), 
           description = COALESCE($2, description),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, name, description`,
      [name, description, id]
    );

    res.json({
      message: 'Especialidade atualizada com sucesso',
      specialty: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar especialidade:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Deletar especialidade
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se especialidade existe
    const existingResult = await pool.query(
      'SELECT id FROM specialties WHERE id = $1',
      [id]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Especialidade não encontrada' });
    }

    // Verificar se há profissionais usando esta especialidade
    const professionalsResult = await pool.query(
      'SELECT id FROM professionals WHERE specialty_id = $1 AND is_active = true',
      [id]
    );

    if (professionalsResult.rows.length > 0) {
      return res.status(400).json({ 
        message: 'Não é possível deletar especialidade que possui profissionais ativos' 
      });
    }

    await pool.query('DELETE FROM specialties WHERE id = $1', [id]);

    res.json({ message: 'Especialidade deletada com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar especialidade:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router; 