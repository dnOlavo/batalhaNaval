// Pegar o formulário de login
var formularioLogin = document.getElementById('formularioLogin');

// Evento de submit do formulário
formularioLogin.addEventListener('submit', function (evento) {
    evento.preventDefault();

    // Pegar valores dos campos
    var nomeUsuario = document.getElementById('nomeUsuario').value.trim();
    var senha = document.getElementById('senha').value;

    // Buscar usuários salvos no localStorage
    var usuarios = JSON.parse(localStorage.getItem('batalha_naval_usuarios') || '{}');

    // Validar credenciais
    if (usuarios[nomeUsuario] && usuarios[nomeUsuario] === senha) {
        // Login bem-sucedido
        localStorage.setItem('batalha_naval_usuario_atual', nomeUsuario);

        Swal.fire({
            icon: 'success',
            title: 'Bem-vindo, Capitão!',
            text: 'Boas-vindas, ' + nomeUsuario + '!',
            confirmButtonColor: '#667eea',
            confirmButtonText: 'Iniciar Batalha'
        }).then(function () {
            window.location.href = 'jogo.html';
        });
    } else {
        // Login falhou
        Swal.fire({
            icon: 'error',
            title: 'Acesso Negado!',
            text: 'Usuário ou senha incorretos.',
            confirmButtonColor: '#e74c3c',
            confirmButtonText: 'Tentar Novamente'
        });
    }
});

// Verificar se já está logado
if (localStorage.getItem('batalha_naval_usuario_atual')) {
    Swal.fire({
        icon: 'info',
        title: 'Já está logado!',
        text: 'Deseja continuar para o jogo?',
        showCancelButton: true,
        confirmButtonColor: '#667eea',
        cancelButtonColor: '#95a5a6',
        confirmButtonText: 'Sim, jogar!',
        cancelButtonText: 'Fazer novo login'
    }).then(function (resultado) {
        if (resultado.isConfirmed) {
            window.location.href = 'jogo.html';
        } else {
            localStorage.removeItem('batalha_naval_usuario_atual');
        }
    });
}