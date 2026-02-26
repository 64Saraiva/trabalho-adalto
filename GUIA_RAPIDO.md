# 🚀 Guia Rápido - Sistema de Reserva de Quadra

## Iniciando o Projeto

```bash
npm start
```

Abra seu navegador em: **http://localhost:3000**

---

## 👥 Como Usar

### 1️⃣ **Registrar Nova Conta**
- Clique em "Registrar"
- Preencha Nome, Email, Telefone (opcional) e Senha
- Clique em "Registrar"

### 2️⃣ **Fazer Login**
- Clique em "Login"
- Digite seu Email e Senha
- Clique em "Entrar"

### 3️⃣ **Buscar Disponibilidade**
- Selecione uma data (a partir de hoje)
- Clique em "Buscar"
- Verá 3 quadras (A, B, C) com horários disponíveis

### 4️⃣ **Fazer Reserva**
- Clique em um horário disponível
- Selecione a duração (1, 2 ou 3 horas)
- Adicione uma descrição (opcional)
- Clique em "Confirmar Reserva"

### 5️⃣ **Gerenciar Minhas Reservas**
- Na seção "Minhas Reservas" veja todas as suas reservas
- Clique em "Cancelar" para cancelar uma reserva

---

## 📊 Exemplo de Dados Padrão

Quando você inicia a aplicação, há 3 quadras disponíveis:
- **Quadra A** - Para vôlei
- **Quadra B** - Para basquete
- **Quadra C** - Para futsal

Horários disponíveis: 06:00 até 22:00 (diariamente)

---

## 🔑 Usuário de Teste

Você pode criar uma conta de teste usando:

```
Email: teste@exemplo.com
Senha: 123456
```

---

## 📁 Estrutura de Pastas

| Pasta | Conteúdo |
|-------|----------|
| `/public` | HTML, CSS e JavaScript do site |
| `/db` | Banco de dados SQLite (criado automaticamente) |
| `server.js` | Código do servidor backend |
| `package.json` | Dependências do projeto |

---

## 🛠️ Dependências Instaladas

- **express** - Framework web
- **sqlite3** - Banco de dados
- **cors** - Compartilhamento de recursos
- **body-parser** - Processamento de requisições

---

## 💾 Banco de Dados

O banco de dados é criado automaticamente ao iniciar o servidor.

Arquivo: `db/reservas.db`

Para resetar o banco, delete o arquivo e reinicie o servidor.

---

## 🔗 Endpoints da API

**Autenticação:**
- `POST /api/usuarios/registrar`
- `POST /api/usuarios/login`

**Reservas:**
- `GET /api/reservas`
- `GET /api/disponibilidade/:data`
- `POST /api/reservas`
- `DELETE /api/reservas/:id`
- `GET /api/usuarios/:usuario_id/reservas`

---

## ⚠️ Dicas Importantes

1. **Não feche a janela do servidor** enquanto estiver usando
2. **Datas futuras**: Só é possível reservar datas a partir de hoje
3. **Mesma hora, mesma quadra**: Não é possível fazer 2 reservas no mesmo horário na mesma quadra
4. **Cancelamento**: Você só pode cancelar suas próprias reservas

---

## 🆘 Problemas Comuns

### ❌ "Porta 3000 já está em uso"
- Feche outros aplicativos usando a porta
- Ou mude a porta em `server.js`: `const PORT = 3001;`

### ❌ "Conexão recusada"
- Verifique se o servidor `npm start` está rodando
- Abra http://localhost:3000

### ❌ Erro ao conectar ao servidor
- Verifique se há firewall bloqueando
- Verifique o console do navegador (F12) para mais detalhes

---

## 📞 Contato/Suporte

Em caso de dúvidas, consulte:
- `README.md` - Documentação completa
- `DESENVOLVIMENTO.md` - Guia de desenvolvimento
- `FUNCIONALIDADES.md` - Lista de funcionalidades

---

**Divirta-se reservando sua quadra! 🏀⚽🏐**
