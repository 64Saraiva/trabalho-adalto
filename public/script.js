const API_URL = 'http://localhost:3000/api';

let usuarioLogado = null;
let quadrasDisp = [];
let precosDisp = [];

document.addEventListener('DOMContentLoaded', () => {
  inicializarApp();
  configurarEventos();
});

function inicializarApp() {
  const usuarioSalvo = localStorage.getItem('usuario');
  if (usuarioSalvo) {
    usuarioLogado = JSON.parse(usuarioSalvo);
    mostrarMainContent();
    carregarDados();
  } else {
    mostrarWelcome();
  }
}

function configurarEventos() {
  // Autenticação
  document.getElementById('loginBtn')?.addEventListener('click', () => abrirAba('login'));
  document.getElementById('registerBtn')?.addEventListener('click', () => abrirAba('registro'));
  document.getElementById('sairBtn')?.addEventListener('click', fazerLogout);
  document.getElementById('registrarBtn')?.addEventListener('click', () => abrirAba('registro'));
  document.getElementById('logarBtn')?.addEventListener('click', () => abrirAba('login'));

  // Formulários
  document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    fazerLogin();
  });
  document.getElementById('registroForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    fazerRegistro();
  });

  // Navegação
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.addEventListener('click', mudarSecao);
  });

  // Modais
  document.querySelectorAll('.close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.target.closest('.modal').style.display = 'none';
    });
  });

  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
      e.target.style.display = 'none';
    }
  });

  // Avaliação
  document.querySelectorAll('.stars-rating i').forEach(star => {
    star.addEventListener('click', function() {
      document.querySelectorAll('.stars-rating i').forEach(s => s.classList.remove('active'));
      for (let i = 0; i < this.dataset.value; i++) {
        document.querySelectorAll('.stars-rating i')[i].classList.add('active');
      }
      document.getElementById('avaliacaoEstrelas').value = this.dataset.value;
    });
  });

  // Filtros histórico
  document.querySelectorAll('.filtro-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.filtro-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      carregarHistorico(this.dataset.filtro);
    });
  });

  // Formulários de reserva
  document.getElementById('dataReservaForm')?.addEventListener('change', buscarQuadras);
  document.getElementById('quadraSelecionada')?.addEventListener('change', buscarQuadras);
  document.getElementById('horaReserva')?.addEventListener('change', atualizarPrecos);
  document.getElementById('duracaoReservaForm')?.addEventListener('change', atualizarPrecos);
  document.getElementById('divisaojogadores')?.addEventListener('change', atualizarValor);
  document.getElementById('btnReservaRapida')?.addEventListener('click', fazerReservaRapida);
  document.getElementById('avaliacaoForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    enviarAvaliacao();
  });
}

// ===== AUTENTICAÇÃO =====

function abrirAba(tab) {
  document.getElementById('authModal').style.display = 'flex';
  mudarAbaAuth(tab);
}

function mudarAbaAuth(tab) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
  document.querySelector(`[data-tab="${tab}"]`)?.classList.add('active');
  document.getElementById(`${tab}Form`)?.classList.add('active');
  document.getElementById('loginError').textContent = '';
  document.getElementById('registroError').textContent = '';
}

async function fazerLogin() {
  const email = document.getElementById('loginEmail').value;
  const senha = document.getElementById('loginSenha').value;
  const errorDiv = document.getElementById('loginError');

  try {
    const response = await fetch(`${API_URL}/usuarios/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    });

    const data = await response.json();

    if (!response.ok) {
      mostrarErro(errorDiv, data.erro || 'Erro no login');
      return;
    }

    usuarioLogado = data;
    localStorage.setItem('usuario', JSON.stringify(usuarioLogado));
    document.getElementById('authModal').style.display = 'none';
    document.getElementById('loginForm').reset();
    mostrarMainContent();
    carregarDados();
  } catch (erro) {
    mostrarErro(errorDiv, 'Erro ao conectar ao servidor');
  }
}

async function fazerRegistro() {
  const nome = document.getElementById('registroNome').value;
  const email = document.getElementById('registroEmail').value;
  const telefone = document.getElementById('registroTelefone').value;
  const senha = document.getElementById('registroSenha').value;
  const senhaConf = document.getElementById('registroSenhaConf').value;
  const errorDiv = document.getElementById('registroError');

  if (senha !== senhaConf) {
    mostrarErro(errorDiv, 'As senhas não coincidem');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/usuarios/registrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email, telefone, senha })
    });

    const data = await response.json();

    if (!response.ok) {
      mostrarErro(errorDiv, data.erro || 'Erro no registro');
      return;
    }

    usuarioLogado = { id: data.id, nome, email };
    localStorage.setItem('usuario', JSON.stringify(usuarioLogado));
    document.getElementById('authModal').style.display = 'none';
    document.getElementById('registroForm').reset();
    mostrarMainContent();
    carregarDados();
  } catch (erro) {
    mostrarErro(errorDiv, 'Erro ao conectar ao servidor');
  }
}

function fazerLogout() {
  usuarioLogado = null;
  localStorage.removeItem('usuario');
  mostrarWelcome();
}

// ===== INTERFACE =====

function mostrarMainContent() {
  document.getElementById('welcomeContent').style.display = 'none';
  document.getElementById('mainContent').style.display = 'block';
  document.getElementById('loginBtn').style.display = 'none';
  document.getElementById('registerBtn').style.display = 'none';
  document.getElementById('usuarioLogado').style.display = 'flex';
  document.getElementById('usuarioNome').textContent = `Olá, ${usuarioLogado.nome.split(' ')[0]}!`;
}

function mostrarWelcome() {
  document.getElementById('welcomeContent').style.display = 'block';
  document.getElementById('mainContent').style.display = 'none';
  document.getElementById('loginBtn').style.display = 'block';
  document.getElementById('registerBtn').style.display = 'block';
  document.getElementById('usuarioLogado').style.display = 'none';
}

function mudarSecao(e) {
  const secao = e.target.closest('.nav-tab-btn').dataset.section;
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`${secao}-section`)?.classList.add('active');
  e.target.closest('.nav-tab-btn').classList.add('active');
}

// ===== CARREGAMENTO DE DADOS =====

async function carregarDados() {
  definirDataMinima();
  await carregarQuadras();
  await carregarConfiguracoes();
  await carregarFidelidade();
  carregarHistorico('todas');
  carregarJogadores();
}

async function carregarQuadras() {
  try {
    const response = await fetch(`${API_URL}/quadras`);
    quadrasDisp = await response.json();
    renderizarSelectQuadras();
    renderizarExplorarQuadras();
  } catch (erro) {
    console.error('Erro ao carregar quadras:', erro);
  }
}

function renderizarSelectQuadras() {
  const select = document.getElementById('quadraSelecionada');
  select.innerHTML = '<option value="">Escolha uma quadra...</option>';
  quadrasDisp.forEach(q => {
    const option = document.createElement('option');
    option.value = q.id;
    option.textContent = `${q.nome} (${q.tipo})`;
    select.appendChild(option);
  });
}

function renderizarExplorarQuadras() {
  const container = document.getElementById('quadrasDetalhes');
  if (!container) return;
  container.innerHTML = '';

  quadrasDisp.forEach(quadra => {
    const icone = { 'Futsal': '⚽', 'Society': '⚽', 'Vôlei': '🏐', 'Tênis': '🎾', 'Beach Tennis': '🏖️'}[quadra.tipo] || '🏀';
    const card = document.createElement('div');
    card.className = 'quadra-detalhe-card';
    card.innerHTML = `
      <div class="quadra-foto">${icone}</div>
      <div class="quadra-detalhes-conteudo">
        <h3>${quadra.nome}</h3>
        <p><strong>Tipo:</strong> ${quadra.tipo}</p>
        <p><strong>Capacidade:</strong> ${quadra.capacidade} pessoas</p>
        <p>${quadra.descricao || ''}</p>
        ${quadra.regras ? `<div class="quadra-regras"><strong>Regras:</strong><ul>${quadra.regras.split(',').map(r => `<li>${r.trim()}</li>`).join('')}</ul></div>` : ''}
      </div>
    `;
    container.appendChild(card);
  });
}

async function carregarConfiguracoes() {
  try {
    const response = await fetch(`${API_URL}/configuracoes`);
    const config = await response.json();
    
    document.getElementById('enderecoDisplay').textContent = config.endereco || '-';
    document.getElementById('telefoneDisplay').textContent = config.telefone || '-';
    document.getElementById('emailDisplay').textContent = config.email || '-';
    document.getElementById('horarioDisplay').textContent = `${config.horario_abertura} às ${config.horario_fechamento}` || '-';
    document.getElementById('politicaCancelamento').textContent = config.politica_cancelamento || '-';
    
    if (config.google_maps_url) {
      document.getElementById('googleMapsBtn').href = config.google_maps_url;
    }
  } catch (erro) {
    console.error('Erro ao carregar configurações:', erro);
  }
}

async function carregarFidelidade() {
  if (!usuarioLogado) return;

  try {
    const response = await fetch(`${API_URL}/fidelidade/${usuarioLogado.id}`);
    const fidelidade = await response.json();
    
    document.getElementById('totalPontos').textContent = fidelidade.pontos || 0;
    document.getElementById('totalReservas').textContent = fidelidade.reservas_total || 0;
    const proximo = 10 - ((fidelidade.reservas_total || 0) % 10);
    document.getElementById('proximoDesconto').textContent = proximo === 10 ? 10 : proximo;
  } catch (erro) {
    console.error('Erro ao carregar fidelidade:', erro);
  }
}

async function carregarHistorico(filtro = 'todas') {
  if (!usuarioLogado) return;

  try {
    const response = await fetch(`${API_URL}/usuarios/${usuarioLogado.id}/reservas`);
    let reservas = await response.json();

    if (filtro !== 'todas') {
      reservas = reservas.filter(r => r.status === filtro);
    }

    const container = document.getElementById('historicoReservas');
    container.innerHTML = '';

    if (reservas.length === 0) {
      container.innerHTML = '<div style="text-align: center; padding: 2rem; color: #999;"><p>📭 Nenhuma reserva encontrada</p></div>';
      return;
    }

    // Agrupar por data
    const reservasPorData = {};
    reservas.forEach(r => {
      const data = new Date(r.data_reserva).toLocaleDateString('pt-BR');
      if (!reservasPorData[data]) reservasPorData[data] = [];
      reservasPorData[data].push(r);
    });

    // Mostrar agrupado por data
    Object.entries(reservasPorData).forEach(([data, reservasData]) => {
      const grupoDiv = document.createElement('div');
      grupoDiv.className = 'reservas-grupo-dia';
      grupoDiv.innerHTML = `<h3 style="margin-top: 1.5rem; margin-bottom: 1rem; color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 0.5rem;">📅 ${data}</h3>`;
      
      reservasData.forEach(reserva => {
        const statusClass = reserva.status === 'ativa' ? 'status-ativa' : 'status-cancelada';
        const statusIcon = reserva.status === 'ativa' ? '✅' : '❌';
        const item = document.createElement('div');
        item.className = 'reserva-card-historico';
        item.innerHTML = `
          <div class="reserva-card-header">
            <div class="reserva-card-titulo">
              <h4>🏀 Quadra ${reserva.quadra_id}</h4>
              <span class="reserva-status-badge ${statusClass}">${statusIcon} ${reserva.status.toUpperCase()}</span>
            </div>
            <div class="reserva-card-hora">
              <strong>⏱️ ${reserva.hora_inicio} - ${reserva.hora_fim}</strong>
            </div>
          </div>
          
          <div class="reserva-card-body">
            <div class="reserva-info-row">
              <span>💰 Valor:</span>
              <strong>R$ ${parseFloat(reserva.valor_total || 0).toFixed(2)}</strong>
            </div>
            <div class="reserva-info-row">
              <span>👥 Jogadores:</span>
              <strong>${reserva.quantidade_jogadores || 1} pessoa(s)</strong>
            </div>
            <div class="reserva-info-row">
              <span>💳 Pagamento:</span>
              <strong>${reserva.tipo_pagamento === 'pix' ? '💳 Pix' : reserva.tipo_pagamento === 'cartao' ? '💳 Cartão' : '💵 Dinheiro'}</strong>
            </div>
          </div>
          
          <div class="reserva-card-footer">
            ${reserva.status === 'ativa' ? `
              <button class="btn btn-sm btn-danger" onclick="cancelarReserva(${reserva.id})">🗑️ Cancelar</button>
              <button class="btn btn-sm btn-primary" onclick="abrirAvaliacao(${reserva.id}, ${reserva.quadra_id})">⭐ Avaliar</button>
            ` : ''}
          </div>
        `;
        grupoDiv.appendChild(item);
      });
      
      container.appendChild(grupoDiv);
    });
  } catch (erro) {
    console.error('Erro ao carregar histórico:', erro);
  }
}

async function carregarJogadores() {
  const data = document.getElementById('dataReservaForm')?.value || new Date().toISOString().split('T')[0];

  try {
    const response = await fetch(`${API_URL}/procurando-jogadores/${data}`);
    const jogadores = await response.json();

    const container = document.getElementById('jogadoresList');
    if (!container) return;
    container.innerHTML = '';

    if (!jogadores || jogadores.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: #999;">Nenhum jogador procurando por enquanto</p>';
      return;
    }

    jogadores.forEach(j => {
      const card = document.createElement('div');
      card.className = 'jogador-card';
      card.innerHTML = `
        <h4>${j.nome}</h4>
        <p>📍 ${j.quadra_nome} - ${j.hora_inicio}</p>
        <div class="jogador-posicoes"><strong>Posições:</strong> ${j.posicoes_abertas || 'Qualquer'}</div>
        <p><strong>📱 ${j.telefone}</strong></p>
        ${j.descricao ? `<p><em>${j.descricao}</em></p>` : ''}
        <button class="btn btn-primary btn-sm" style="width: 100%; margin-top: 1rem;" onclick="entrarEmContato('${j.telefone}')">
          📱 Entrar em Contato
        </button>
      `;
      container.appendChild(card);
    });
  } catch (erro) {
    console.error('Erro ao carregar jogadores:', erro);
  }
}

// ===== RESERVAS =====

function definirDataMinima() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  const dataminima = `${ano}-${mes}-${dia}`;
  
  const input = document.getElementById('dataReservaForm');
  if (input) {
    input.min = dataminima;
    input.value = dataminima;
  }
}

async function buscarQuadras() {
  const quadraId = document.getElementById('quadraSelecionada').value;
  const data = document.getElementById('dataReservaForm').value;

  if (!quadraId || !data) return;

  try {
    // Buscar disponibilidade de horários para a quadra nessa data
    const response = await fetch(`${API_URL}/disponibilidade-quadra/${quadraId}/${data}`);
    const disponibilidade = await response.json();

    const select = document.getElementById('horaReserva');
    select.innerHTML = '<option value="">Selecione o horário...</option>';

    // Mostrar apenas horários disponíveis
    Object.entries(disponibilidade).forEach(([hora, disponivel]) => {
      if (disponivel) {
        const option = document.createElement('option');
        option.value = hora;
        option.textContent = hora;
        select.appendChild(option);
      }
    });

    atualizarPrecos();
  } catch (erro) {
    console.error('Erro ao buscar horários:', erro);
  }
}

async function atualizarPrecos() {
  const quadraId = document.getElementById('quadraSelecionada').value;
  const data = document.getElementById('dataReservaForm').value;

  if (!quadraId || !data) return;

  try {
    const response = await fetch(`${API_URL}/precos/${quadraId}/${data}`);
    precosDisp = await response.json();
    atualizarValor();
  } catch (erro) {
    console.error('Erro ao atualizar preços:', erro);
  }
}

function atualizarValor() {
  const hora = document.getElementById('horaReserva').value;
  const duracao = parseInt(document.getElementById('duracaoReservaForm').value) || 1;
  const divisao = parseInt(document.getElementById('divisaojogadores').value) || 1;

  if (!hora || !precosDisp.length) return;

  const precosHora = precosDisp.filter(p => p.hora === hora);
  if (precosHora.length === 0) return;

  const precoObj = precosHora[0];
  const valorTotal = (precoObj.valor_promocional || precoObj.valor_normal || 0) * duracao;
  const valorIndividual = valorTotal / divisao;

  document.getElementById('precoDisplay').textContent = `R$ ${valorTotal.toFixed(2)}`;
  document.getElementById('promocaoDisplay').textContent = precoObj.valor_promocional ? '✓ Promoção ativa' : '-';
  document.getElementById('valorIndividual').textContent = valorIndividual.toFixed(2);
}

function fazerReservaRapida() {
  const quadraId = document.getElementById('quadraSelecionada').value;
  const hora = document.getElementById('horaReserva').value;
  const data = document.getElementById('dataReservaForm').value;
  const duracao = parseInt(document.getElementById('duracaoReservaForm').value) || 1;

  if (!quadraId || !hora || !data) {
    alert('Preencha quadra, data e horário');
    return;
  }

  const tipoPagamento = document.getElementById('tipoPagamento').value || 'pix';
  const quantidadeJogadores = parseInt(document.getElementById('quantidadeJogadores').value) || 1;
  
  const [h, m] = hora.split(':');
  const horaFim = String(parseInt(h) + duracao).padStart(2, '0') + ':' + m;
  const preco = document.getElementById('precoDisplay').textContent.replace('R$ ', '').replace(',', '.');

  fazerReserva(quadraId, data, hora, horaFim, preco, tipoPagamento, quantidadeJogadores);
}

async function fazerReserva(quadraId, data, hora, horaFim, preco, tipoPagamento, quantidadeJogadores) {
  try {
    const response = await fetch(`${API_URL}/reservas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usuario_id: usuarioLogado.id,
        quadra_id: parseInt(quadraId),
        data_reserva: data,
        hora_inicio: hora,
        hora_fim: horaFim,
        valor_total: parseFloat(preco),
        tipo_pagamento: tipoPagamento,
        quantidade_jogadores: quantidadeJogadores
      })
    });

    const resultado = await response.json();

    if (!response.ok) {
      alert('Erro: ' + resultado.erro);
      return;
    }

    if (resultado.id) {
      await fetch(`${API_URL}/pagamentos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reserva_id: resultado.id,
          usuario_id: usuarioLogado.id,
          valor: parseFloat(preco),
          tipo: tipoPagamento
        })
      });
    }

    alert('✅ Reserva confirmada com sucesso!');
    document.getElementById('reservasForm').reset();
    carregarHistorico('todas');
    carregarFidelidade();
    document.querySelectorAll('.nav-tab-btn')[3].click();
  } catch (erro) {
    alert('Erro ao fazer reserva: ' + erro.message);
  }
}

async function cancelarReserva(id) {
  if (!confirm('Tem certeza que deseja cancelar esta reserva?')) return;

  try {
    const response = await fetch(`${API_URL}/reservas/${id}`, { method: 'DELETE' });

    if (!response.ok) {
      alert('Erro ao cancelar reserva');
      return;
    }

    alert('Reserva cancelada com sucesso!');
    carregarHistorico('todas');
    carregarFidelidade();
  } catch (erro) {
    alert('Erro ao conectar ao servidor');
  }
}

// ===== AVALIAÇÕES =====

function abrirAvaliacao(reservaId, quadraId) {
  document.getElementById('avaliacaoReservaId').value = reservaId;
  document.getElementById('avaliacaoQuadraId').value = quadraId;
  document.getElementById('avaliacaoEstrelas').value = 0;
  document.getElementById('avaliacaoComentario').value = '';
  document.querySelectorAll('.stars-rating i').forEach(s => s.classList.remove('active'));
  document.getElementById('avaliacaoModal').style.display = 'flex';
}

async function enviarAvaliacao() {
  const reservaId = parseInt(document.getElementById('avaliacaoReservaId').value);
  const quadraId = parseInt(document.getElementById('avaliacaoQuadraId').value);
  const estrelas = parseInt(document.getElementById('avaliacaoEstrelas').value);
  const comentario = document.getElementById('avaliacaoComentario').value;

  if (!estrelas) {
    alert('Selecione uma classificação');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/avaliacoes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reserva_id: reservaId,
        usuario_id: usuarioLogado.id,
        quadra_id: quadraId,
        estrelas,
        comentario
      })
    });

    if (!response.ok) {
      alert('Erro ao enviar avaliação');
      return;
    }

    alert('Obrigado pela sua avaliação!');
    document.getElementById('avaliacaoModal').style.display = 'none';
    carregarHistorico('todas');
  } catch (erro) {
    alert('Erro ao conectar ao servidor');
  }
}

// ===== UTILIDADES =====

function mostrarErro(elemento, mensagem) {
  elemento.textContent = mensagem;
  elemento.classList.add('show');
}

function entrarEmContato(telefone) {
  window.open(`https://wa.me/55${telefone.replace(/\D/g, '')}?text=Olá, gostaria de participar da sua partida!`);
}
