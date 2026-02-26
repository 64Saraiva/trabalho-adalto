# Instruções para Continuar o Desenvolvimento

## 🚀 Como Usar Este Projeto

### Iniciando o Servidor
O servidor está configurado para rodar em `http://localhost:3000`

```bash
npm start
```

## 📦 Estrutura de Arquivos

```
reserva-quadra-escolar/
├── public/
│   ├── index.html           # Interface HTML
│   ├── styles.css           # Estilos CSS
│   └── script.js            # JavaScript do cliente
│
├── db/
│   └── reservas.db          # Banco de dados SQLite (gerado automaticamente)
│
├── server.js                # Servidor Express
├── package.json             # Dependências
├── README.md                # Documentação
└── .gitignore               # Arquivos ignorados pelo git
```

## 🎯 Funcionalidades Implementadas

✅ Autenticação (login/registro)
✅ Visualizar disponibilidade de quadras
✅ Fazer reservas com duração personalizável
✅ Visualizar minhas reservas
✅ Cancelar reservas
✅ Interface responsiva para mobile, tablet e desktop

## 🔧 Tecnologias

- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **Backend**: Node.js + Express.js
- **Banco de Dados**: SQLite3
- **Comunicação**: REST API com JSON

## 📝 Endpoints da API

### Autenticação
- `POST /api/usuarios/registrar` - Registrar novo usuário
- `POST /api/usuarios/login` - Fazer login

### Reservas
- `GET /api/reservas` - Listar todas as reservas ativas
- `GET /api/disponibilidade/:data` - Verificar disponibilidade de uma data
- `POST /api/reservas` - Criar nova reserva
- `DELETE /api/reservas/:id` - Cancelar uma reserva
- `GET /api/usuarios/:usuario_id/reservas` - Listar reservas do usuário

## 🎨 Paleta de Cores

```css
--primary-color: #2563eb;      /* Azul */
--secondary-color: #1e40af;    /* Azul escuro */
--success-color: #16a34a;      /* Verde */
--danger-color: #dc2626;       /* Vermelho */
--warning-color: #f59e0b;      /* Amarelo */
```

## 🔒 Informações de Segurança

⚠️ **Nota importante**: Este é um protótipo educacional. Para produção:

- [ ] Implementar JWT (JSON Web Tokens) para autenticação
- [ ] Criptografar senhas com bcrypt
- [ ] Validação robuusta server-side
- [ ] HTTPS ativado
- [ ] Proteção CSRF
- [ ] Rate limiting
- [ ] Validação de CORS mais restritiva

## 🐛 Debugação

Para ver logs do servidor, verifique o console onde npm start está rodando.

Para debugar o frontend, use as DevTools do navegador (F12).

## 📱 Responsividade

O design é 100% responsivo:
- Desktop: 1920px+
- Tablet: 768px - 1024px
- Mobile: 320px - 767px

## 🆘 Solução de Problemas

### Porta 3000 já está em uso
```bash
# Altere a porta em server.js
const PORT = 3001;  // ou outra porta disponível
```

### Erro de banco de dados
- Verifique se a pasta `db/` existe
- Delete `db/reservas.db` para resetar o banco

### Frontend não se conecta ao backend
- Verifique se o servidor está rodando
- Verifique a URL da API em `public/script.js`

## 📚 Próximas Melhorias Sugeridas

1. **Autenticação robusta**: Implementar JWT
2. **Envio de emails**: Confirmação de reserva via email
3. **Dashboard de admin**: Gerenciar horários e quadras
4. **Calendário visual**: Visualização em grid de calendário
5. **Notificações**: Push notifications para lembretes
6. **Pagamento**: Integração com gateway de pagamento
7. **Relatórios**: Estatísticas de uso das quadras
8. **Integração com Google Calendar**: Sincronizar reservas

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto é de código aberto sob a licença MIT.
