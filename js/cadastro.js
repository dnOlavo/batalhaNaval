// Pegar elementos
var campoSenha = document.getElementById('senha');
var divForca = document.getElementById('forcaSenha');
var formulario = document.getElementById('formularioCadastro');

// Verificar força da senha enquanto digita
campoSenha.addEventListener('input', function () {
    var senha = this.value;
    var forca = 0;

    // Calcular força
    if (senha.length >= 6) forca++;
    if (senha.length >= 10) forca++;
    if (/[a-z]/.test(senha) && /[A-Z]/.test(senha)) forca++;
    if (/[0-9]/.test(senha)) forca++;
    if (/[^a-zA-Z0-9]/.test(senha)) forca++;

    // Exibir indicador
    if (senha.length === 0) {
        divForca.innerHTML = '';
    } else if (forca <= 2) {
        divForca.innerHTML = '<span class="forca-fraca">Senha Fraca ⚠️</span>';
    } else if (forca <= 3) {
        divForca.innerHTML = '<span class="forca-media">Senha Média ⚡</span>';
    } else {
        divForca.innerHTML = '<span class="forca-forte">Senha Forte ✓</span>';
    }
});

// Processar cadastro
formulario.addEventListener('submit', function (evento) {
    evento.preventDefault();

    // Pegar valores
    var nomeUsuario = document.getElementById('nomeUsuario').value.trim();
    var senha = document.getElementById('senha').value;
    var confirmarSenha = document.getElementById('confirmarSenha').value;

    // Validação 1: Nome muito curto
    if (nomeUsuario.length < 3) {
        Swal.fire({
            icon: 'error',
            title: 'Nome muito curto!',
            text: 'O nome de usuário deve ter no mínimo 3 caracteres.',
            confirmButtonColor: '#e74c3c'
        });
        return;
    }

    // Validação 2: Senha muito curta
    if (senha.length < 6) {
        Swal.fire({
            icon: 'error',
            title: 'Senha muito curta!',
            text: 'A senha deve ter no mínimo 6 caracteres.',
            confirmButtonColor: '#e74c3c'
        });
        return;
    }

    // Validação 3: Senhas diferentes
    if (senha !== confirmarSenha) {
        Swal.fire({
            icon: 'error',
            title: 'Senhas não coincidem!',
            text: 'As senhas digitadas são diferentes.',
            confirmButtonColor: '#e74c3c'
        });
        return;
    }

    // Buscar usuários existentes
    var usuarios = JSON.parse(localStorage.getItem('batalha_naval_usuarios') || '{}');

    // Verificar se usuário já existe
    if (usuarios[nomeUsuario]) {
        Swal.fire({
            icon: 'error',
            title: 'Usuário já existe!',
            text: 'Este nome de usuário já está em uso. Escolha outro.',
            confirmButtonColor: '#e74c3c'
        });
        return;
    }

    // Salvar novo usuário
    usuarios[nomeUsuario] = senha;
    localStorage.setItem('batalha_naval_usuarios', JSON.stringify(usuarios));

    // Sucesso
    Swal.fire({
        icon: 'success',
        title: 'Alistamento Concluído!',
        text: 'Bem-vindo à frota, ' + nomeUsuario + '!',
        confirmButtonColor: '#27ae60',
        confirmButtonText: 'Ir para Login'
    }).then(function () {
        window.location.href = 'index.html';
    });
});