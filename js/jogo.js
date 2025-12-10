var usuario = localStorage.getItem('batalha_naval_usuario_atual');
if (!usuario) window.location.href = 'index.html';
document.getElementById('usuarioAtual').textContent = usuario;
var jogoAtivo = false, pausado = false, intervalo = null, segundos = 0, dificuldade = 'facil', tamanho = 10, navios = [], tabuleiro = [], tentativas = 0, acertos = 0;
var config = { facil: { navios: 5, tamanho: 10 }, medio: { navios: 7, tamanho: 10 }, dificil: { navios: 10, tamanho: 12 } };
function criarTabuleiro() {
    var t = document.getElementById('tabuleiro');
    t.innerHTML = '';
    t.style.gridTemplateColumns = 'repeat(' + tamanho + ',1fr)';
    tabuleiro = [];
    for (var i = 0; i < tamanho * tamanho; i++) {
        var c = document.createElement('div');
        c.className = 'celula';
        c.onclick = (function (idx) { return function () { clicarCelula(idx); }; })(i);
        t.appendChild(c);
        tabuleiro.push({ navio: false, acerto: false, erro: false });
    }
}
function posicionarNavios() {
    navios = [];
    var n = config[dificuldade].navios;
    while (navios.length < n) {
        var p = Math.floor(Math.random() * (tamanho * tamanho));
        if (navios.indexOf(p) == -1) {
            navios.push(p);
            tabuleiro[p].navio = true;
        }
    }
}
function clicarCelula(i) {
    if (!jogoAtivo || pausado) return;
    if (tabuleiro[i].acerto || tabuleiro[i].erro) return;
    tentativas++;
    document.getElementById('tentativas').textContent = tentativas;
    var c = document.getElementById('tabuleiro').children[i];
    if (tabuleiro[i].navio) {
        tabuleiro[i].acerto = true;
        c.className = 'celula acerto';
        acertos++;
        document.getElementById('acertos').textContent = acertos;
        document.getElementById('naviosRestantes').textContent = (navios.length - acertos);
        if (acertos == navios.length) ganhou();
    } else {
        tabuleiro[i].erro = true;
        c.className = 'celula erro';
    }
    var p = Math.round((acertos / tentativas) * 100);
    document.getElementById('precisao').textContent = p + '%';
}
function iniciarJogo() {
    jogoAtivo = true;
    pausado = false;
    tentativas = 0;
    acertos = 0;
    segundos = 0;
    document.getElementById('tentativas').textContent = '0';
    document.getElementById('acertos').textContent = '0';
    document.getElementById('precisao').textContent = '0%';
    document.getElementById('naviosRestantes').textContent = config[dificuldade].navios;
    criarTabuleiro();
    posicionarNavios();
    document.getElementById('cronometro').textContent = '00:00';
    intervalo = setInterval(function () {
        if (!pausado) {
            segundos++;
            var m = Math.floor(segundos / 60);
            var s = segundos % 60;
            document.getElementById('cronometro').textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
        }
    }, 1000);
    document.getElementById('btnPausar').disabled = false;
    document.getElementById('btnParar').disabled = false;
    Swal.fire({ icon: 'info', title: 'Batalha Iniciada!', text: 'Encontre os ' + config[dificuldade].navios + ' navios!', timer: 2000, showConfirmButton: false });
}
function pausarJogo() {
    pausado = !pausado;
    var b = document.getElementById('btnPausar');
    b.textContent = pausado ? '▶ Continuar' : '⏸ Pausar';
    b.className = pausado ? 'botao botao-sucesso' : 'botao botao-alerta';
}
function pararJogo() {
    Swal.fire({ icon: 'warning', title: 'Parar jogo?', showCancelButton: true, confirmButtonText: 'Sim', cancelButtonText: 'Não' }).then(function (r) {
        if (r.isConfirmed) encerrar();
    });
}
function encerrar() {
    jogoAtivo = false;
    pausado = false;
    clearInterval(intervalo);
    document.getElementById('btnPausar').disabled = true;
    document.getElementById('btnParar').disabled = true;
    for (var i = 0; i < navios.length; i++) {
        var c = document.getElementById('tabuleiro').children[navios[i]];
        if (!c.className.includes('acerto')) c.className = 'celula navio-visivel';
    }
}
function ganhou() {
    encerrar();
    var r = JSON.parse(localStorage.getItem('batalha_naval_rankings') || '{}');
    if (!r[dificuldade]) r[dificuldade] = [];
    r[dificuldade].push({ jogador: usuario, tempo: segundos, tentativas: tentativas, precisao: Math.round((acertos / tentativas) * 100) });
    r[dificuldade].sort(function (a, b) { return a.tempo != b.tempo ? a.tempo - b.tempo : (a.tentativas != b.tentativas ? a.tentativas - b.tentativas : b.precisao - a.precisao); });
    r[dificuldade] = r[dificuldade].slice(0, 10);
    localStorage.setItem('batalha_naval_rankings', JSON.stringify(r));
    var m = Math.floor(segundos / 60);
    var s = segundos % 60;
    Swal.fire({ icon: 'success', title: 'Vitória!', html: '<p>Tempo: ' + m + ':' + (s < 10 ? '0' + s : s) + '</p><p>Tentativas: ' + tentativas + '</p>', confirmButtonText: 'Ver Ranking' }).then(function () { abrirRanking(); });
}
function mudarDificuldade(d) {
    if (jogoAtivo) { Swal.fire({ icon: 'warning', text: 'Pare o jogo primeiro!' }); return; }
    dificuldade = d;
    tamanho = config[d].tamanho;
    var b = document.querySelectorAll('.botao-dificuldade');
    for (var i = 0; i < b.length; i++)b[i].className = 'botao botao-dificuldade';
    event.target.className = 'botao botao-dificuldade ativo';
}
function abrirRanking() {
    document.getElementById('modalRanking').className = 'modal-ranking ativo';
    verRanking('facil');
}
function fecharRanking() {
    document.getElementById('modalRanking').className = 'modal-ranking';
}
function verRanking(nv) {
    var r = JSON.parse(localStorage.getItem('batalha_naval_rankings') || '{}')[nv] || [];
    var l = document.getElementById('listaRanking');
    l.innerHTML = '';
    if (r.length == 0) { l.innerHTML = '<li class="item-ranking">Nenhum registro</li>'; return; }
    for (var i = 0; i < r.length; i++) {
        var li = document.createElement('li');
        li.className = 'item-ranking' + (i == 0 ? ' top1' : (i == 1 ? ' top2' : (i == 2 ? ' top3' : '')));
        var m = Math.floor(r[i].tempo / 60);
        var s = r[i].tempo % 60;
        li.innerHTML = '<span>#' + (i + 1) + '</span><span>' + r[i].jogador + ' <small>(' + r[i].tentativas + ' tent., ' + r[i].precisao + '%)</small></span><span>' + m + ':' + (s < 10 ? '0' + s : s) + '</span>';
        l.appendChild(li);
    }
    var b = document.querySelectorAll('.abas-ranking button');
    for (var i = 0; i < b.length; i++) {
        b[i].className = '';
        if ((i == 0 && nv == 'facil') || (i == 1 && nv == 'medio') || (i == 2 && nv == 'dificil')) b[i].className = 'ativo';
    }
}
function sairJogo() {
    Swal.fire({ icon: 'question', title: 'Sair?', showCancelButton: true, confirmButtonText: 'Sim', cancelButtonText: 'Não' }).then(function (r) {
        if (r.isConfirmed) { localStorage.removeItem('batalha_naval_usuario_atual'); window.location.href = 'index.html'; }
    });
}
criarTabuleiro();