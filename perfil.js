// ====== MOTOR DE CAPTURA DE DADOS DA URL ======

// 1. Mandamos o JavaScript ler os parâmetros que vieram no link (a barra de endereços)
let parametros = new URLSearchParams(window.location.search);

// 2. Capturamos cada dado enviado pelo QR Code
let petNome = parametros.get("pet") || "Pet Desconhecido";
let petPorte = parametros.get("porte") || "Não Informado";
let donoNome = parametros.get("dono") || "Disponível na Medalha";
let donoTelefone = parametros.get("tel") || "5581999999999"; // Número padrão de segurança

// ====== AJUSTE DE GALA PARA O PALCO ======
// Deixamos o botão de GPS sempre visível para a demonstração com o celular dar 100% certo!
let botaoGPS = document.getElementById("btn-enviar-localizacao");
if (botaoGPS) {
    botaoGPS.style.display = "block";
    botaoGPS.style.backgroundColor = "#ff3333"; // Vermelho Alerta Máximo
}

// 3. Jogamos esses dados dinâmicos na tela do celular de quem escaneou!
if (document.getElementById("exibir-nome-pet")) {
    document.getElementById("exibir-nome-pet").innerText = petNome;
}
if (document.getElementById("exibir-porte-pet")) {
    document.getElementById("exibir-porte-pet").innerText = `Porte: ${petPorte}`;
}
if (document.getElementById("exibir-nome-dono")) {
    document.getElementById("exibir-nome-dono").innerText = donoNome;
}

// Configura o link de ligação direta para o telefone que o dono cadastrou
let linkLigar = document.getElementById("link-ligar-dono");
if (linkLigar) {
    linkLigar.href = `tel:${donoTelefone}`;
}

// ====== MONITORAMENTO DO BOTÃO DE GPS ======
if (botaoGPS) {
    botaoGPS.addEventListener("click", function(evento) {
        // Evita que a página recarregue
        evento.preventDefault();
        
        if (navigator.geolocation) {
            alert("Buscando coordenadas de satélite... Aguarde um segundo.");

            navigator.geolocation.getCurrentPosition(function(posicao) {
                let latitude = posicao.coords.latitude;
                let longitude = posicao.coords.longitude;

                // Criamos o link oficial do Google Maps injetando as variáveis reais com $
                let linkMapa = `https://www.google.com/maps?q=${latitude},${longitude}`;

                // Mensagem personalizada que vai pro WhatsApp do dono
                let textoMensagem = `Olá! Eu acabei de escanear a medalha do ${petNome} e localizei ele! Aqui está a minha localização atual no mapa: ${linkMapa}`;
                let textoCodificado = encodeURIComponent(textoMensagem);

                // Montamos o link do WhatsApp com o telefone real vindo do QR Code!
                let linkWhatsApp = `https://api.whatsapp.com/send?phone=${donoTelefone}&text=${textoCodificado}`;

                // Redireciona o usuário para o WhatsApp com a mensagem pronta
                window.location.href = linkWhatsApp;

            }, function(erro) {
                alert("Para enviar a localização, você precisa permitir o acesso ao GPS do celular.");
            });
        } else {
            alert("Desculpe, o seu celular não dá suporte para o rastreamento via GPS.");
        }
    });
}