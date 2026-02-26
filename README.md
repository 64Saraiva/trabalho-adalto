# 🏀 Sistema de Reserva de Quadra Escolar

Um site moderno e intuitivo para reservar quadras de uma escola.

## 🎯 Funcionalidades

- ✅ Autenticação de usuários (login e registro)
- ✅ Visualização de disponibilidade por data
- ✅ Reserva de quadras com duração personalizável
- ✅ Visualização de minhas reservas
- ✅ Cancelamento de reservas
- ✅ Interface responsiva e amigável

## 🛠️ Tecnologias Utilizadas

**Frontend:**
- HTML5
- CSS3 (Design responsivo)
- JavaScript vanilla

**Backend:**
- Node.js
- Express.js
- SQLite3

## 📋 Pré-requisitos

- Node.js (v14 ou superior)
- npm (gerenciador de pacotes)

## 🚀 Como Instalar e Executar

### 1. Instalar Dependências

```bash
npm install
```

### 2. Criar Banco de Dados

O banco de dados será criado automaticamente na primeira execução do servidor.

### 3. Iniciar o Servidor

```bash
npm start
```

O servidor rodará em: **http://localhost:3000**

## 📁 Estrutura do Projeto

```
reserva-quadra-escolar/
├── public/
│   ├── index.html      # HTML principal
│   ├── styles.css      # Estilos da aplicação
│   └── script.js       # JavaScript do frontend
├── db/
│   └── reservas.db     # Banco de dados SQLite (criado automaticamente)
├── server.js           # Backend Express
├── package.json        # Dependências do projeto
└── README.md           # Este arquivo
```

## 🔧 Endpoints da API

### Usuários
- `POST /api/usuarios/registrar` - Registrar novo usuário
- `POST /api/usuarios/login` - Login de usuário

### Reservas
- `GET /api/reservas` - Obter todas as reservas
- `GET /api/disponibilidade/:data` - Obter disponibilidade de uma data
- `POST /api/reservas` - Criar nova reserva
- `DELETE /api/reservas/:id` - Cancelar reserva
- `GET /api/usuarios/:usuario_id/reservas` - Obter reservas do usuário

## 💾 Banco de Dados

### Tabelas

**usuarios**
- id (INTEGER, PRIMARY KEY)
- nome (TEXT)
- email (TEXT, UNIQUE)
- telefone (TEXT)
- senha (TEXT)
- criado_em (DATETIME)

**reservas**
- id (INTEGER, PRIMARY KEY)
- usuario_id (INTEGER, FOREIGN KEY)
- data_reserva (DATE)
- hora_inicio (TIME)
- hora_fim (TIME)
- quadra (TEXT)
- descricao (TEXT)
- status (TEXT)
- criado_em (DATETIME)

## 🎨 Funcionalidades da Interface

### Autenticação
- Modal de login/registro
- Validação de campos
- Mensagens de erro amigáveis

### Busca de Disponibilidade
- Seleção de data com validação (apenas datas futuras)
- Visualização de 3 quadras (A, B, C)
- Horários disponíveis de 06:00 até 22:00

### Gerencimento de Reservas
- Seleção de quadra e horário
- Escolha de duração (1, 2 ou 3 horas)
- Descrição opcional para eventos
- Lista de minhas reservas com opção de cancelamento

## 🌈 Cores Padrão

- **Primária**: #2563eb (Azul)
- **Secundária**: #1e40af (Azul escuro)
- **Sucesso**: #16a34a (Verde)
- **Perigo**: #dc2626 (Vermelho)

## 📱 Responsividade

O site é 100% responsivo e funciona em:
- Desktop (1920px+)
- Tablet (768px - 1024px)
- Mobile (320px - 767px)

## 🔒 Segurança

⚠️ **Nota**: Este é um projeto educacional. Para uso em produção:
- Implementar autenticação JWT
- Criptografar senhas com bcrypt
- Adicionar validação server-side robuusta
- Implementar HTTPS
- Adicionar proteção CSRF

## 📝 Licença

Este projeto é de código aberto.

## 👨‍💻 Desenvolvido por

Seu Nome/Empresa

## 📞 Suporte

Em caso de dúvidas ou problemas, entre em contato.
