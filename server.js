const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Banco de dados
const dbPath = path.join(__dirname, 'db', 'reservas.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('Erro ao conectar ao banco:', err.message);
  else console.log('✓ Conectado ao banco de dados SQLite');
});

// Criar tabelas se não existirem
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      telefone TEXT,
      senha TEXT NOT NULL,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS quadras (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      tipo TEXT NOT NULL,
      descricao TEXT,
      foto_url TEXT,
      regras TEXT,
      capacidade INTEGER,
      estado TEXT DEFAULT 'ativo'
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS precos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quadra_id INTEGER NOT NULL,
      dia_semana TEXT NOT NULL,
      hora TEXT NOT NULL,
      valor_normal DECIMAL(10,2),
      valor_promocional DECIMAL(10,2),
      FOREIGN KEY (quadra_id) REFERENCES quadras(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS reservas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      quadra_id INTEGER NOT NULL,
      data_reserva DATE NOT NULL,
      hora_inicio TIME NOT NULL,
      hora_fim TIME NOT NULL,
      valor_total DECIMAL(10,2),
      status TEXT DEFAULT 'ativa',
      tipo_pagamento TEXT,
      quantidade_jogadores INTEGER,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
      FOREIGN KEY (quadra_id) REFERENCES quadras(id),
      UNIQUE(data_reserva, hora_inicio, quadra_id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS pagamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reserva_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      valor DECIMAL(10,2),
      tipo TEXT NOT NULL,
      status TEXT DEFAULT 'pendente',
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (reserva_id) REFERENCES reservas(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS avaliacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reserva_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      quadra_id INTEGER NOT NULL,
      estrelas INTEGER NOT NULL CHECK(estrelas >= 1 AND estrelas <= 5),
      comentario TEXT,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (reserva_id) REFERENCES reservas(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
      FOREIGN KEY (quadra_id) REFERENCES quadras(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS fidelidade (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL UNIQUE,
      pontos INTEGER DEFAULT 0,
      reservas_total INTEGER DEFAULT 0,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS planos_mensais (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      data_inicio DATE NOT NULL,
      data_fim DATE NOT NULL,
      quantidade_reservas INTEGER,
      usado INTEGER DEFAULT 0,
      valor_total DECIMAL(10,2),
      status TEXT DEFAULT 'ativo',
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS lista_presenca (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reserva_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      presente INTEGER DEFAULT 0,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (reserva_id) REFERENCES reservas(id),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS procurando_jogadores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      quadra_id INTEGER NOT NULL,
      data_reserva DATE NOT NULL,
      hora_inicio TIME NOT NULL,
      posicoes_abertas TEXT,
      descricao TEXT,
      status TEXT DEFAULT 'ativa',
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
      FOREIGN KEY (quadra_id) REFERENCES quadras(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS configuracoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chave TEXT NOT NULL UNIQUE,
      valor TEXT
    )
  `);

  // Inserir dados padrão de quadras
  db.run(`INSERT OR IGNORE INTO quadras (id, nome, tipo, descricao, capacidade, regras) VALUES
    (1, 'Quadra A', 'Futsal', 'Quadra de futsal com piso de madeira', 8, 'Chuteira obrigatória'),
    (2, 'Quadra B', 'Society', 'Quadra de society com grama sintética', 11, 'Chuteira obrigatória'),
    (3, 'Quadra C', 'Vôlei', 'Quadra de vôlei com piso de madeira', 12, 'Sapato de quadra'),
    (4, 'Quadra D', 'Tênis', 'Quadra de tênis com saibro', 2, 'Tênis com solado apropriado'),
    (5, 'Quadra E', 'Beach Tennis', 'Quadra de beach tennis com areia', 2, 'Sapato apropriado')
  `);

  // Inserir preços padrão com horários completos (6:00 a 23:00)
  const horariosCompletos = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'
  ];
  
  const diasSemana = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  
  const tabelaPrecos = {
    1: { // Futsal: R$ 80-150
      madrugada: 80,    // 6-10h
      manha: 90,        // 10-14h
      tarde: 100,       // 14-18h
      noite: 150        // 18-23h
    },
    2: { // Society: R$ 120-220
      madrugada: 120,   // 6-10h
      manha: 140,       // 10-14h
      tarde: 160,       // 14-18h
      noite: 220        // 18-23h (horário nobre)
    },
    3: { // Vôlei: R$ 70-130
      madrugada: 70,    // 6-10h
      manha: 85,        // 10-14h
      tarde: 100,       // 14-18h
      noite: 130        // 18-23h
    },
    4: { // Tênis: R$ 60-120
      madrugada: 60,    // 6-10h
      manha: 70,        // 10-14h
      tarde: 80,        // 14-18h
      noite: 120        // 18-23h
    },
    5: { // Beach Tennis: R$ 80-160
      madrugada: 80,    // 6-10h
      manha: 100,       // 10-14h
      tarde: 130,       // 14-18h
      noite: 160        // 18-23h
    }
  };

  diasSemana.forEach(dia => {
    Object.entries(tabelaPrecos).forEach(([quadraId, precos]) => {
      horariosCompletos.forEach(hora => {
        const horas = parseInt(hora.split(':')[0]);
        let valor = precos.madrugada;
        
        if (horas >= 10 && horas < 14) valor = precos.manha;
        else if (horas >= 14 && horas < 18) valor = precos.tarde;
        else if (horas >= 18) valor = precos.noite;
        
        db.run(
          'INSERT OR IGNORE INTO precos (quadra_id, dia_semana, hora, valor_normal, valor_promocional) VALUES (?, ?, ?, ?, ?)',
          [quadraId, dia, hora, valor, valor * 0.8]
        );
      });
    });
  });

  // Inserir configurações padrão
  db.run(`INSERT OR IGNORE INTO configuracoes (chave, valor) VALUES
    ('endereco', 'Rua Exemplo, 123 - Vila Teste, São Paulo - SP'),
    ('telefone', '(11) 99999-9999'),
    ('email', 'contato@quadras.com.br'),
    ('horario_abertura', '06:00'),
    ('horario_fechamento', '23:00'),
    ('google_maps_url', 'https://maps.google.com/'),
    ('politica_cancelamento', 'Cancelamento gratuito até 24 horas antes'),
    ('tempo_minimo_reserva', '60'),
    ('tempo_maximo_reserva', '180'),
    ('desconto_fidelidade_10', '10')
  `);
});

// ===== ENDPOINTS DE USUÁRIOS =====

// Registrar novo usuário
app.post('/api/usuarios/registrar', (req, res) => {
  const { nome, email, telefone, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: 'Nome, email e senha são obrigatórios' });
  }

  db.run(
    'INSERT INTO usuarios (nome, email, telefone, senha) VALUES (?, ?, ?, ?)',
    [nome, email, telefone, senha],
    function(err) {
      if (err) {
        return res.status(400).json({ erro: 'Email já cadastrado' });
      }
      res.json({ id: this.lastID, mensagem: 'Usuário registrado com sucesso' });
    }
  );
});

// Login
app.post('/api/usuarios/login', (req, res) => {
  const { email, senha } = req.body;

  db.get(
    'SELECT id, nome, email FROM usuarios WHERE email = ? AND senha = ?',
    [email, senha],
    (err, row) => {
      if (err || !row) {
        return res.status(401).json({ erro: 'Email ou senha inválidos' });
      }
      res.json(row);
    }
  );
});

// ===== ENDPOINTS DE RESERVAS =====

// Obter todas as reservas
app.get('/api/reservas', (req, res) => {
  db.all('SELECT * FROM reservas WHERE status = "ativa" ORDER BY data_reserva, hora_inicio', (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

// Obter disponibilidade de uma data
app.get('/api/disponibilidade/:data', (req, res) => {
  const { data } = req.params;

  db.all(
    'SELECT hora_inicio, hora_fim, quadra FROM reservas WHERE data_reserva = ? AND status = "ativa"',
    [data],
    (err, rows) => {
      if (err) return res.status(500).json({ erro: err.message });
      
      const horarios = [
        '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
        '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
        '18:00', '19:00', '20:00', '21:00', '22:00'
      ];

      const quadras = ['Quadra A', 'Quadra B', 'Quadra C'];
      const disponibilidade = {};

      quadras.forEach(quadra => {
        disponibilidade[quadra] = {};
        horarios.forEach(hora => {
          const reservado = rows.some(r => 
            r.quadra === quadra && 
            r.hora_inicio === hora
          );
          disponibilidade[quadra][hora] = !reservado;
        });
      });

      res.json(disponibilidade);
    }
  );
});

// Criar nova reserva
app.post('/api/reservas', (req, res) => {
  const { usuario_id, data_reserva, hora_inicio, hora_fim, quadra, descricao } = req.body;

  if (!usuario_id || !data_reserva || !hora_inicio || !hora_fim || !quadra) {
    return res.status(400).json({ erro: 'Campos obrigatórios faltando' });
  }

  // Validar se já existe reserva no mesmo horário e quadra
  db.get(
    `SELECT id FROM reservas 
     WHERE data_reserva = ? AND quadra = ? AND hora_inicio = ? AND status = 'ativa'`,
    [data_reserva, quadra, hora_inicio],
    (err, row) => {
      if (row) {
        return res.status(400).json({ erro: 'Horário já reservado para esta quadra' });
      }

      db.run(
        `INSERT INTO reservas (usuario_id, data_reserva, hora_inicio, hora_fim, quadra, descricao) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [usuario_id, data_reserva, hora_inicio, hora_fim, quadra, descricao],
        function(err) {
          if (err) return res.status(500).json({ erro: err.message });
          res.json({ id: this.lastID, mensagem: 'Reserva criada com sucesso' });
        }
      );
    }
  );
});

// Cancelar reserva
app.delete('/api/reservas/:id', (req, res) => {
  const { id } = req.params;

  db.run(
    'UPDATE reservas SET status = "cancelada" WHERE id = ?',
    [id],
    function(err) {
      if (err) return res.status(500).json({ erro: err.message });
      if (this.changes === 0) {
        return res.status(404).json({ erro: 'Reserva não encontrada' });
      }
      res.json({ mensagem: 'Reserva cancelada com sucesso' });
    }
  );
});

// Obter reservas de um usuário
app.get('/api/usuarios/:usuario_id/reservas', (req, res) => {
  const { usuario_id } = req.params;

  db.all(
    'SELECT * FROM reservas WHERE usuario_id = ? ORDER BY data_reserva DESC',
    [usuario_id],
    (err, rows) => {
      if (err) return res.status(500).json({ erro: err.message });
      res.json(rows);
    }
  );
});

// ===== ENDPOINTS DE QUADRAS =====

// Obter todas as quadras
app.get('/api/quadras', (req, res) => {
  db.all('SELECT * FROM quadras WHERE estado = "ativo"', (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

// Obter detalhes de uma quadra
app.get('/api/quadras/:quadra_id', (req, res) => {
  const { quadra_id } = req.params;
  
  db.get('SELECT * FROM quadras WHERE id = ?', [quadra_id], (err, quadra) => {
    if (err) return res.status(500).json({ erro: err.message });
    if (!quadra) return res.status(404).json({ erro: 'Quadra não encontrada' });
    
    // Obter avaliações
    db.all(
      'SELECT * FROM avaliacoes WHERE quadra_id = ? ORDER BY criado_em DESC LIMIT 10',
      [quadra_id],
      (err, avaliacoes) => {
        quadra.avaliacoes = avaliacoes || [];
        res.json(quadra);
      }
    );
  });
});

// ===== ENDPOINTS DE PREÇOS =====

// Obter preços de uma quadra para uma data
app.get('/api/precos/:quadra_id/:data', (req, res) => {
  const { quadra_id, data } = req.params;
  const diaSemana = new Date(data).toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0].trim();
  const diasMap = {
    'segunda': 'Segunda',
    'terça': 'Terça',
    'quarta': 'Quarta',
    'quinta': 'Quinta',
    'sexta': 'Sexta',
    'sábado': 'Sábado',
    'domingo': 'Domingo'
  };
  const diaFormatado = Object.entries(diasMap).find(([key]) => 
    diaSemana.toLowerCase().includes(key))?.[1] || 'Segunda';

  db.all(
    `SELECT * FROM precos WHERE quadra_id = ? AND dia_semana = ? ORDER BY hora`,
    [quadra_id, diaFormatado],
    (err, rows) => {
      if (err) return res.status(500).json({ erro: err.message });
      res.json(rows || []);
    }
  );
});

// ===== ENDPOINTS DE DISPONIBILIDADE =====

// Obter disponibilidade de uma quadra para uma data
app.get('/api/disponibilidade-quadra/:quadra_id/:data', (req, res) => {
  const { quadra_id, data } = req.params;

  db.all(
    'SELECT hora_inicio, hora_fim FROM reservas WHERE quadra_id = ? AND data_reserva = ? AND status = "ativa"',
    [quadra_id, data],
    (err, reservadas) => {
      if (err) return res.status(500).json({ erro: err.message });

      const horarios = [
        '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
        '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
        '18:00', '19:00', '20:00', '21:00', '22:00'
      ];

      const disponibilidade = {};
      horarios.forEach(hora => {
        const reservado = reservadas.some(r => r.hora_inicio === hora);
        disponibilidade[hora] = !reservado;
      });

      res.json(disponibilidade);
    }
  );
});

// ===== ENDPOINTS DE AVALIAÇÕES =====

// Adicionar avaliação
app.post('/api/avaliacoes', (req, res) => {
  const { reserva_id, usuario_id, quadra_id, estrelas, comentario } = req.body;

  if (!reserva_id || !usuario_id || !quadra_id || !estrelas) {
    return res.status(400).json({ erro: 'Campos obrigatórios faltando' });
  }

  db.run(
    `INSERT INTO avaliacoes (reserva_id, usuario_id, quadra_id, estrelas, comentario)
     VALUES (?, ?, ?, ?, ?)`,
    [reserva_id, usuario_id, quadra_id, estrelas, comentario],
    function(err) {
      if (err) return res.status(500).json({ erro: err.message });
      res.json({ id: this.lastID, mensagem: 'Avaliação registrada' });
    }
  );
});

// Obter avaliações de uma quadra
app.get('/api/quadras/:quadra_id/avaliacoes', (req, res) => {
  const { quadra_id } = req.params;

  db.all(
    `SELECT a.*, u.nome FROM avaliacoes a
     JOIN usuarios u ON a.usuario_id = u.id
     WHERE a.quadra_id = ? ORDER BY a.criado_em DESC`,
    [quadra_id],
    (err, rows) => {
      if (err) return res.status(500).json({ erro: err.message });
      res.json(rows || []);
    }
  );
});

// ===== ENDPOINTS DE FIDELIDADE =====

// Obter pontos de fidelidade
app.get('/api/fidelidade/:usuario_id', (req, res) => {
  const { usuario_id } = req.params;

  db.get('SELECT * FROM fidelidade WHERE usuario_id = ?', [usuario_id], (err, row) => {
    if (err) return res.status(500).json({ erro: err.message });
    if (!row) {
      db.run('INSERT INTO fidelidade (usuario_id) VALUES (?)', [usuario_id]);
      return res.json({ usuario_id, pontos: 0, reservas_total: 0 });
    }
    res.json(row);
  });
});

// ===== ENDPOINTS DE PAGAMENTO =====

// Registrar pagamento
app.post('/api/pagamentos', (req, res) => {
  const { reserva_id, usuario_id, valor, tipo } = req.body;

  if (!reserva_id || !usuario_id || !valor || !tipo) {
    return res.status(400).json({ erro: 'Campos obrigatórios faltando' });
  }

  db.run(
    `INSERT INTO pagamentos (reserva_id, usuario_id, valor, tipo, status)
     VALUES (?, ?, ?, ?, 'confirmado')`,
    [reserva_id, usuario_id, valor, tipo],
    function(err) {
      if (err) return res.status(500).json({ erro: err.message });
      res.json({ id: this.lastID, mensagem: 'Pagamento registrado' });
    }
  );
});

// ===== ENDPOINTS DE PROCURANDO JOGADORES =====

// Criar ou atualizar procura por jogadores
app.post('/api/procurando-jogadores', (req, res) => {
  const { usuario_id, quadra_id, data_reserva, hora_inicio, posicoes_abertas, descricao } = req.body;

  if (!usuario_id || !quadra_id || !data_reserva) {
    return res.status(400).json({ erro: 'Campos obrigatórios faltando' });
  }

  db.run(
    `INSERT INTO procurando_jogadores (usuario_id, quadra_id, data_reserva, hora_inicio, posicoes_abertas, descricao)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [usuario_id, quadra_id, data_reserva, hora_inicio, posicoes_abertas, descricao],
    function(err) {
      if (err) return res.status(500).json({ erro: err.message });
      res.json({ id: this.lastID, mensagem: 'Procura por jogadores criada' });
    }
  );
});

// Obter procuras ativas
app.get('/api/procurando-jogadores/:data', (req, res) => {
  const { data } = req.params;

  db.all(
    `SELECT pj.*, u.nome, u.telefone, q.nome as quadra_nome
     FROM procurando_jogadores pj
     JOIN usuarios u ON pj.usuario_id = u.id
     JOIN quadras q ON pj.quadra_id = q.id
     WHERE pj.data_reserva = ? AND pj.status = 'ativa'
     ORDER BY pj.criado_em DESC`,
    [data],
    (err, rows) => {
      if (err) return res.status(500).json({ erro: err.message });
      res.json(rows || []);
    }
  );
});

// ===== ENDPOINTS DE LISTA DE PRESENÇA =====

// Adicionar à lista de presença
app.post('/api/lista-presenca', (req, res) => {
  const { reserva_id, usuario_id } = req.body;

  if (!reserva_id || !usuario_id) {
    return res.status(400).json({ erro: 'Campos obrigatórios faltando' });
  }

  db.run(
    `INSERT INTO lista_presenca (reserva_id, usuario_id, presente)
     VALUES (?, ?, 1)`,
    [reserva_id, usuario_id],
    function(err) {
      if (err) return res.status(500).json({ erro: err.message });
      res.json({ id: this.lastID, mensagem: 'Adicionado à lista de presença' });
    }
  );
});

// ===== ENDPOINTS DE CONFIGURAÇÕES =====

// Obter todas as configurações
app.get('/api/configuracoes', (req, res) => {
  db.all('SELECT * FROM configuracoes', (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    
    const config = {};
    rows.forEach(row => {
      config[row.chave] = row.valor;
    });
    res.json(config);
  });
});

// Obter configuração específica
app.get('/api/configuracoes/:chave', (req, res) => {
  const { chave } = req.params;

  db.get('SELECT valor FROM configuracoes WHERE chave = ?', [chave], (err, row) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json({ valor: row?.valor || null });
  });
});
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log('Pressione Ctrl+C para parar\n');
});
