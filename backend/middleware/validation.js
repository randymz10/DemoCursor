import { body, validationResult } from 'express-validator';

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Dados inválidos',
      errors: errors.array()
    });
  }
  next();
};

// Validações para autenticação
const loginValidation = [
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
  handleValidationErrors
];

// Validações para profissionais
const professionalValidation = [
  body('name').isLength({ min: 3 }).withMessage('Nome deve ter pelo menos 3 caracteres'),
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
  body('crm').isLength({ min: 5 }).withMessage('CRM deve ter pelo menos 5 caracteres'),
  body('specialty_id').isInt().withMessage('ID da especialidade deve ser um número'),
  body('phone').optional().isMobilePhone('pt-BR').withMessage('Telefone inválido'),
  handleValidationErrors
];

// Validações para pacientes
const patientValidation = [
  body('name').isLength({ min: 3 }).withMessage('Nome deve ter pelo menos 3 caracteres'),
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
  body('cpf').isLength({ min: 11, max: 14 }).withMessage('CPF inválido'),
  body('phone').optional().isMobilePhone('pt-BR').withMessage('Telefone inválido'),
  body('birth_date').optional().isISO8601().withMessage('Data de nascimento inválida'),
  handleValidationErrors
];

// Validações para agendamentos
const appointmentValidation = [
  body('professional_id').isInt().withMessage('ID do profissional deve ser um número'),
  body('patient_id').isInt().withMessage('ID do paciente deve ser um número'),
  body('appointment_date').isISO8601().withMessage('Data do agendamento inválida'),
  body('duration_minutes').optional().isInt({ min: 15, max: 240 }).withMessage('Duração deve ser entre 15 e 240 minutos'),
  body('status').optional().isIn(['scheduled', 'confirmed', 'cancelled', 'completed', 'no_show']).withMessage('Status inválido'),
  handleValidationErrors
];

// Validações para especialidades
const specialtyValidation = [
  body('name').isLength({ min: 3 }).withMessage('Nome deve ter pelo menos 3 caracteres'),
  body('description').optional().isLength({ min: 10 }).withMessage('Descrição deve ter pelo menos 10 caracteres'),
  handleValidationErrors
];

export {
  loginValidation,
  professionalValidation,
  patientValidation,
  appointmentValidation,
  specialtyValidation,
  handleValidationErrors
}; 