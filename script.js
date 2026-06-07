// VARIÁVEIS GLOBAIS DO MOTOR DE MAPAS
let meuMapa = null;
let marcadorPet = null;

// Coordenadas padrão do MVP se o pet estiver seguro (Avenida Paulista)
const COORD_SEGURO = [-23.5616, -46.656]; 

document.addEventListener("DOMContentLoaded", function() {
    if (localStorage.getItem("usuario_logado") === "sim") {
        document.getElementById("tela-login").style.display = "none";
        document.getElementById("app-container").classList.remove("app-escondido");
        setTimeout(inicializarMapaReal, 200);
    }
});

// ==========================================
// 1. INICIALIZADOR DO MAPA INTERATIVO (LEAFLET)
// ==========================================
function inicializarMapaReal() {
    if (meuMapa !== null) {
        meuMapa.invalidateSize();
        return;
    }

    let statusSumiu = localStorage.getItem("pet_desaparecido");
    let latSalva = localStorage.getItem("lat_desaparecido");
    let lngSalva = localStorage.getItem("lng_desaparecido");
    
    let pontoInicial = COORD_SEGURO;
    
    if (statusSumiu === "sim" && latSalva && lngSalva) {
        pontoInicial = [parseFloat(latSalva), parseFloat(lngSalva)];
    }

    meuMapa = L.map('mapa-id', {
        zoomControl: false,
        attributionControl: false
    }).setView(pontoInicial, 16);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(meuMapa);

    atualizarEstadoVisualMapa();
}

// ==========================================
// 2. MOTOR DE LOGIN REAL
// ==========================================
document.getElementById("form-login").addEventListener("submit", function(evento) {
    evento.preventDefault();
    localStorage.setItem("usuario_logado", "sim");
    
    document.getElementById("tela-login").style.opacity = "0";
    setTimeout(() => {
        document.getElementById("tela-login").style.display = "none";
        let app = document.getElementById("app-container");
        app.classList.remove("app-escondido");
        setTimeout(inicializarMapaReal, 100);
    }, 300);
});

// ==========================================
// 3. MOTOR DE CADASTRO REAL 
// ==========================================
document.getElementById("form-cadastro").addEventListener("submit", function(evento) {
    evento.preventDefault();

    let nomeDono = document.getElementById("nome-dono").value;
    let telefone = document.getElementById("telefone-dono").value;
    let nomePet = document.getElementById("nome-pet").value;
    let porte = document.getElementById("porte-pet").value;

    localStorage.setItem("cadastro_nome_pet", nomePet);
    localStorage.setItem("cadastro_porte_pet", porte);
    localStorage.setItem("pet_desaparecido", "nao");

    document.querySelector(".card-pet-topo h3").innerText = nomePet.toUpperCase();
    document.querySelector(".card-pet-topo p").innerText = `${porte} Porte • Atualizado agora`;

    let areaQRCode = document.getElementById("area-qrcode");
    areaQRCode.innerHTML = "";

    let urlBase = "https://oneforallquirk17.github.io/RadarPet-MVP/";
    let linkResgate = `${urlBase}perfil-pet.html?pet=${encodeURIComponent(nomePet)}&porte=${encodeURIComponent(porte)}&dono=${encodeURIComponent(nomeDono)}&tel=${encodeURIComponent(telefone)}`;

    new QRCode(areaQRCode, {
        text: linkResgate,
        width: 180, height: 180, colorDark: "#0A4DA2", colorLight: "#ffffff"
    });

    document.getElementById("wrapper-qrcode").classList.remove("hidden");
    
    atualizarEstadoVisualMapa();
    alert(`Sucesso! A medalha inteligente do ${nomePet} foi gerada!`);
});

// ==========================================
// 4. MOTOR DE ALERTA COM COORDENADAS E NOVOS DADOS 🌍📊
// ==========================================
document.getElementById("btn-alerta").addEventListener("click", function(evento) {
    evento.preventDefault();

    let nomePetAlerta = document.getElementById("id-medalha").value.trim();
    let localSumiu = document.getElementById("local-sumiu").value.trim();
    
    // Capturando as novas variáveis que você pediu, chefe!
    let idade = document.getElementById("alerta-idade").value.trim();
    let vacinado = document.getElementById("alerta-vacinado").value;
    let pelagem = document.getElementById("alerta-pelagem").value.trim();
    let coleira = document.getElementById("alerta-coleira").value.trim();
    let temperamento = document.getElementById("alerta-temperamento").value;
    
    let botao = this;

    if (nomePetAlerta === "" || localSumiu === "" || idade === "" || pelagem === "" || coleira === "") {
        alert("Por favor, preencha todas as especificações do pet desaparecido!");
        return; 
    }

    botao.innerHTML = "<i class='fas fa-spinner fa-spin'></i> CALCULANDO RADAR...";
    botao.disabled = true;

    // Consultamos o endereço via API aberta
    let urlBusca = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(localSumiu)}`;

    fetch(urlBusca)
        .then(resposta => resposta.json())
        .then(dados => {
            if (dados && dados.length > 0) {
                let lat = dados[0].lat;
                let lon = dados[0].lon;

                // Gravamos os dados base e os novos campos no LocalStorage
                localStorage.setItem("pet_desaparecido", "sim");
                localStorage.setItem("local_desaparecimento", localSumiu);
                localStorage.setItem("cadastro_nome_pet", nomePetAlerta);
                localStorage.setItem("lat_desaparecido", lat);
                localStorage.setItem("lng_desaparecido", lon);
                
                // Salvando as novas especificações fofinhas
                localStorage.setItem("alerta_idade", idade);
                localStorage.setItem("alerta_vacinado", vacinado);
                localStorage.setItem("alerta_pelagem", pelagem);
                localStorage.setItem("alerta_coleira", coleira);
                localStorage.setItem("alerta_temperamento", temperamento);

                alert(`🚨 ALERTA GERAL ENVIADO!\nFicha técnica do ${nomePetAlerta} indexada ao mapa interativo com sucesso.`);
                
                botao.style.backgroundColor = "#2D3748"; 
                botao.innerHTML = "<i class='fas fa-check-circle'></i> ALERTA DISPARADO!";
                botao.disabled = false;
                
                mudarTela('tela-mapa');
            } else {
                alert("Endereço não localizado. Digite um local válido (Ex: Rua, Cidade).");
                botao.innerHTML = "<i class='fas fa-bell'></i> Disparar Alerta na Comunidade";
                botao.disabled = false;
            }
        })
        .catch(erro => {
            console.error(erro);
            alert("Erro de conexão. Salvando em modo de contingência local.");
            localStorage.setItem("pet_desaparecido", "sim");
            localStorage.setItem("local_desaparecimento", localSumiu);
            localStorage.setItem("cadastro_nome_pet", nomePetAlerta);
            localStorage.setItem("lat_desaparecido", "-23.5675");
            localStorage.setItem("lng_desaparecido", "-46.649");
            botao.disabled = false;
            mudarTela('tela-mapa');
        });
});

// ==========================================
// 5. ATUALIZADOR DO MAPA INTERATIVO COM POPUP RICO 🎈
// ==========================================
function atualizarEstadoVisualMapa() {
    if (!meuMapa) return;

    let statusSumiu = localStorage.getItem("pet_desaparecido");
    let nomeSalvo = localStorage.getItem("cadastro_nome_pet") || "BUDDY";
    let localSalvo = localStorage.getItem("local_desaparecimento") || "R. das Flores, 123 - Jardim Paulista";
    let latSalva = localStorage.getItem("lat_desaparecido");
    let lngSalva = localStorage.getItem("lng_desaparecido");
    
    // Resgatando as novas características
    let idadeSalva = localStorage.getItem("alerta_idade") || "3 anos";
    let vacinadoSalvo = localStorage.getItem("alerta_vacinado") || "Sim";
    let pelagemSalva = localStorage.getItem("alerta_pelagem") || "Dourada";
    let coleiraSalva = localStorage.getItem("alerta_coleira") || "Nenhuma";
    let temperamentoSalvo = localStorage.getItem("alerta_temperamento") || "Dócil";

    let enderecoTitulo = document.querySelector(".endereco-texto h4");
    let enderecoSubtitulo = document.querySelector(".endereco-texto p");
    let statusOnlineTag = document.querySelector(".cor-online");

    if (marcadorPet) {
        meuMapa.removeLayer(marcadorPet);
    }

    let coordenadaAlvo = COORD_SEGURO;
    let corPin = "#0A4DA2"; 
    let iconeFa = "fa-paw";

    if (statusSumiu === "sim") {
        if(latSalva && lngSalva) coordenadaAlvo = [parseFloat(latSalva), parseFloat(lngSalva)];
        corPin = "#FF7A00"; 
        iconeFa = "fa-exclamation-triangle";

        if (enderecoTitulo) { enderecoTitulo.innerText = `ÚLTIMO SINAL: ${localSalvo.toUpperCase()}`; enderecoTitulo.style.color = "#E53E3E"; }
        if (enderecoSubtitulo) { enderecoSubtitulo.innerHTML = `Status: <span style="color:#E53E3E; font-weight:bold;">DESAPARECIDO</span>`; }
        if (statusOnlineTag) { statusOnlineTag.innerText = "● Alerta Máximo"; statusOnlineTag.style.color = "#E53E3E"; }
    } else {
        if (enderecoTitulo) { enderecoTitulo.innerText = "R. das Flores, 123 - Jardim Paulista"; enderecoTitulo.style.color = "#0A4DA2"; }
        if (enderecoSubtitulo) { enderecoSubtitulo.innerHTML = `São Paulo - SP • <span class="txt-laranja">Precisão: 5m</span>`; }
        if (statusOnlineTag) { statusOnlineTag.innerText = "● Online"; statusOnlineTag.style.color = "#10B981"; }
    }

    let iconeCustomizado = L.divIcon({
        className: 'marcador-custom-container',
        html: `
            <div class="pulso-mapa-interativo" style="background-color: ${corPin}44"></div>
            <div class="pin-mapa-interativo" style="background-color: ${corPin}">
                <i class="fas ${iconeFa}"></i>
            </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });

    // 🚀 O SHOW DO MVP: Criamos o balão com os novos dados estruturados em HTML
    let conteudoPopup = `
        <div class="popup-pet-dados">
            <h3><i class="fas fa-id-card"></i> ${nomeSalvo.toUpperCase()}</h3>
            <p><i class="fas fa-birthday-cake"></i> <b>Idade:</b> ${idadeSalva}</p>
            <p><i class="fas fa-syringe"></i> <b>Vacinado:</b> ${vacinadoSalvo}</p>
            <p><i class="fas fa-palette"></i> <b>Pelagem:</b> ${pelagemSalva}</p>
            <p><i class="fas fa-vest"></i> <b>Coleira:</b> ${coleiraSalva}</p>
            <p><i class="fas fa-hand-holding-heart"></i> <b>Perfil:</b> <span style="color:#FF7A00">${temperamentoSalvo}</span></p>
        </div>
    `;

    // Criamos o marcador e atrelamos o Popup interativo a ele (.bindPopup)
    marcadorPet = L.marker(coordenadaAlvo, { icon: iconeCustomizado })
        .addTo(meuMapa)
        .bindPopup(conteudoPopup);
        
    // Se o pet estiver sumido, já abre o balão de dados na tela automaticamente!
    if (statusSumiu === "sim") {
        marcadorPet.openPopup();
    }
    
    meuMapa.flyTo(coordenadaAlvo, 16, { animate: true, duration: 1.8 });
}

// ==========================================
// 6. NAVEGAÇÃO ENTRE ABAS E CONTROLES DE ZOOM
// ==========================================
function mudarTela(idTela) {
    document.querySelectorAll('.tela-app').forEach(tela => tela.classList.remove('ativa'));
    document.querySelectorAll('.menu-item').forEach(btn => btn.classList.remove('ativo'));
    
    document.getElementById(idTela).classList.add('ativa');
    
    let botoesMenu = document.querySelectorAll('.menu-item');
    if(idTela === 'tela-mapa') botoesMenu[0].classList.add('ativo');
    if(idTela === 'tela-cadastro') botoesMenu[1].classList.add('ativo');
    if(idTela === 'tela-alerta') botoesMenu[2].classList.add('ativo');

    if(idTela === 'tela-mapa') {
        setTimeout(() => {
            if (meuMapa) {
                meuMapa.invalidateSize(); 
                atualizarEstadoVisualMapa();
            }
        }, 50);
    }
}

// ==========================================
// 7. FUNÇÕES INTERATIVAS DE CONTROLE DO MAPA
// ==========================================
function ampliarMapa() { if (meuMapa) meuMapa.setZoom(meuMapa.getZoom() + 1); }
function reduzirMapa() { if (meuMapa) meuMapa.setZoom(meuMapa.getZoom() - 1); }

// 🚀 NOVA FUNÇÃO: Detecta onde o pin está e faz o mapa "voar" de volta para ele!
function recentralizarMapa() {
    if (!meuMapa) return;

    let statusSumiu = localStorage.getItem("pet_desaparecido");
    let latSalva = localStorage.getItem("lat_desaparecido");
    let lngSalva = localStorage.getItem("lng_desaparecido");
    
    let coordenadaAlvo = COORD_SEGURO;

    // Se o pet estiver desaparecido, a centralização volta para o local do alerta
    if (statusSumiu === "sim" && latSalva && lngSalva) {
        coordenadaAlvo = [parseFloat(latSalva), parseFloat(lngSalva)];
    }

    // Faz o mapa deslizar suavemente de volta para a localização exata do pet
    meuMapa.flyTo(coordenadaAlvo, 16, {
        animate: true,
        duration: 1.2
    });
    
    // Se houver um marcador na tela, reabre o balãozinho fofinho de dados ao centralizar
    if (marcadorPet) {
        setTimeout(() => {
            marcadorPet.openPopup();
        }, 1200); // Aguarda a animação do voo terminar para abrir o popup
    }
}