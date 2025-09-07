import pool from './config.js';
import bcrypt from 'bcryptjs';

const seedData = async () => {
  try {
    // Inserir especialidades
    const specialties = [
      { name: 'Cardiologia', description: 'Especialidade médica que trata do coração e sistema cardiovascular' },
      { name: 'Dermatologia', description: 'Especialidade médica que trata da pele, cabelos e unhas' },
      { name: 'Endocrinologia', description: 'Especialidade médica que trata de distúrbios hormonais' },
      { name: 'Ginecologia', description: 'Especialidade médica que trata da saúde da mulher' },
      { name: 'Neurologia', description: 'Especialidade médica que trata do sistema nervoso' },
      { name: 'Ortopedia', description: 'Especialidade médica que trata de problemas ósseos e articulares' },
      { name: 'Pediatria', description: 'Especialidade médica que trata de crianças e adolescentes' },
      { name: 'Psiquiatria', description: 'Especialidade médica que trata de distúrbios mentais' },
      { name: 'Urologia', description: 'Especialidade médica que trata do sistema urinário' },
      { name: 'Oftalmologia', description: 'Especialidade médica que trata dos olhos' }
    ];

    for (const specialty of specialties) {
      await pool.query(
        'INSERT INTO specialties (name, description) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING',
        [specialty.name, specialty.description]
      );
    }

    // Buscar especialidades para usar nos profissionais
    const specialtyResult = await pool.query('SELECT id, name FROM specialties');
    const specialtiesList = specialtyResult.rows;

    // Inserir profissionais de exemplo
    const professionals = [
      {
        name: 'Dr. João Silva',
        email: 'joao.silva@clinica.com',
        password: '123456',
        crm: '12345-SP',
        specialty: 'Cardiologia',
        phone: '(11) 99999-1111',
        address: 'Rua das Flores, 123 - São Paulo, SP'
      },
      {
        name: 'Dra. Maria Santos',
        email: 'maria.santos@clinica.com',
        password: '123456',
        crm: '54321-SP',
        specialty: 'Dermatologia',
        phone: '(11) 99999-2222',
        address: 'Av. Paulista, 456 - São Paulo, SP'
      },
      {
        name: 'Dr. Carlos Oliveira',
        email: 'carlos.oliveira@clinica.com',
        password: '123456',
        crm: '67890-SP',
        specialty: 'Endocrinologia',
        phone: '(11) 99999-3333',
        address: 'Rua Augusta, 789 - São Paulo, SP'
      },
      {
        name: 'Dra. Ana Costa',
        email: 'ana.costa@clinica.com',
        password: '123456',
        crm: '09876-SP',
        specialty: 'Ginecologia',
        phone: '(11) 99999-4444',
        address: 'Rua Oscar Freire, 321 - São Paulo, SP'
      },
      {
        name: 'Dr. Pedro Lima',
        email: 'pedro.lima@clinica.com',
        password: '123456',
        crm: '11223-SP',
        specialty: 'Neurologia',
        phone: '(11) 99999-5555',
        address: 'Av. Brigadeiro Faria Lima, 654 - São Paulo, SP'
      }
    ];

    for (const professional of professionals) {
      const specialty = specialtiesList.find(s => s.name === professional.specialty);
      if (specialty) {
        const passwordHash = await bcrypt.hash(professional.password, 10);
        await pool.query(
          `INSERT INTO professionals (name, email, password_hash, crm, specialty_id, phone, address) 
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (email) DO NOTHING`,
          [professional.name, professional.email, passwordHash, professional.crm, specialty.id, professional.phone, professional.address]
        );
      }
    }

    // Inserir pacientes de exemplo
    const patients = [
      {
        name: 'Roberto Almeida',
        email: 'roberto.almeida@email.com',
        password: '123456',
        cpf: '123.456.789-00',
        phone: '(11) 88888-1111',
        address: 'Rua das Palmeiras, 100 - São Paulo, SP',
        birth_date: '1985-03-15',
        gender: 'Masculino'
      },
      {
        name: 'Fernanda Rodrigues',
        email: 'fernanda.rodrigues@email.com',
        password: '123456',
        cpf: '987.654.321-00',
        phone: '(11) 88888-2222',
        address: 'Av. Morumbi, 200 - São Paulo, SP',
        birth_date: '1990-07-22',
        gender: 'Feminino'
      },
      {
        name: 'Lucas Mendes',
        email: 'lucas.mendes@email.com',
        password: '123456',
        cpf: '456.789.123-00',
        phone: '(11) 88888-3333',
        address: 'Rua dos Pinheiros, 300 - São Paulo, SP',
        birth_date: '1988-11-08',
        gender: 'Masculino'
      },
      {
        name: 'Juliana Ferreira',
        email: 'juliana.ferreira@email.com',
        password: '123456',
        cpf: '789.123.456-00',
        phone: '(11) 88888-4444',
        address: 'Av. Jabaquara, 400 - São Paulo, SP',
        birth_date: '1992-04-30',
        gender: 'Feminino'
      },
      {
        name: 'Marcos Pereira',
        email: 'marcos.pereira@email.com',
        password: '123456',
        cpf: '321.654.987-00',
        phone: '(11) 88888-5555',
        address: 'Rua Vergueiro, 500 - São Paulo, SP',
        birth_date: '1983-09-12',
        gender: 'Masculino'
      }
    ];

    for (const patient of patients) {
      const passwordHash = await bcrypt.hash(patient.password, 10);
      await pool.query(
        `INSERT INTO patients (name, email, password_hash, cpf, phone, address, birth_date, gender) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (email) DO NOTHING`,
        [patient.name, patient.email, passwordHash, patient.cpf, patient.phone, patient.address, patient.birth_date, patient.gender]
      );
    }

    console.log('✅ Dados de exemplo inseridos com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao inserir dados de exemplo:', error);
    throw error;
  }
};

const runSeed = async () => {
  try {
    await seedData();
    console.log('🎉 Seed concluído com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('💥 Erro no seed:', error);
    process.exit(1);
  }
};

runSeed(); 