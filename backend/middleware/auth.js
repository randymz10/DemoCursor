import jwt from 'jsonwebtoken';
import pool from '../database/config.js';

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Token de acesso necessário' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verificar se o usuário ainda existe no banco
    let user;
    if (decoded.userType === 'professional') {
      const result = await pool.query(
        'SELECT id, name, email, crm, specialty_id, is_active FROM professionals WHERE id = $1',
        [decoded.userId]
      );
      user = result.rows[0];
    } else if (decoded.userType === 'patient') {
      const result = await pool.query(
        'SELECT id, name, email, cpf, is_active FROM patients WHERE id = $1',
        [decoded.userId]
      );
      user = result.rows[0];
    }

    if (!user || !user.is_active) {
      return res.status(401).json({ message: 'Usuário não encontrado ou inativo' });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      userType: decoded.userType,
      ...user
    };
    
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token inválido' });
  }
};

const authenticateProfessional = (req, res, next) => {
  if (req.user.userType !== 'professional') {
    return res.status(403).json({ message: 'Acesso restrito a profissionais' });
  }
  next();
};

const authenticatePatient = (req, res, next) => {
  if (req.user.userType !== 'patient') {
    return res.status(403).json({ message: 'Acesso restrito a pacientes' });
  }
  next();
};

export {
  authenticateToken,
  authenticateProfessional,
  authenticatePatient
}; 