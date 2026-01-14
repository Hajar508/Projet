if (!localStorage.getItem('estConnecte')) window.location.href = 'index.html';
function deconnexion() { localStorage.removeItem('estConnecte'); window.location.href = 'index.html'; }


const configs = {
    users: {
        url: 'https://jsonplaceholder.typicode.com/users',
        titre: 'Gestion des Adhérents',
        cols: ['id', 'name', 'email', 'phone'], 
        labels: ['ID', 'Nom', 'Email', 'Téléphone'] 
    },
    posts: {
        url: 'https://jsonplaceholder.typicode.com/posts',
        titre: 'Inventaire des Livres',
        cols: ['id', 'title'],
        labels: ['Réf', 'Titre de l\'ouvrage']
    },
    comments: {
        url: 'https://jsonplaceholder.typicode.com/comments',
        titre: 'Répertoire des Auteurs',
        cols: ['id', 'name', 'email'],
        labels: ['ID', 'Nom Auteur', 'Contact / Agent']
    },
    todos: {
        url: 'https://jsonplaceholder.typicode.com/todos',
        titre: 'Suivi des Emprunts',
        cols: ['id', 'title', 'completed'],
        labels: ['Numéro', 'Détails de l\'emprunt', 'Statut (Rendu)']
    },
    photos: {
        url: 'https://jsonplaceholder.typicode.com/photos',
        titre: 'Catalogue & Couvertures',
        cols: ['id', 'title', 'url'],
        labels: ['ID', 'Titre', 'Aperçu']
    }
};

let entiteActuelle = null;
let donnees = [];
let page = 1;
const parPage = 7;
let modal;

document.addEventListener('DOMContentLoaded', () => {
    modal = new bootstrap.Modal(document.getElementById('modalForm'));
    chargerGraphiques();
});


function naviguer(cible) {
    document.querySelectorAll('.menu-link').forEach(l => l.classList.remove('active'));
    document.getElementById('lien-' + cible).classList.add('active');
   
    document.getElementById('section-dashboard').style.display = (cible === 'dashboard') ? 'block' : 'none';
    document.getElementById('section-crud').style.display = (cible === 'dashboard') ? 'none' : 'block';

    if(cible !== 'dashboard') chargerDonnees(cible);
}


async function chargerDonnees(type) {
    entiteActuelle = type;
    document.getElementById('titre-crud').innerText = configs[type].titre;

    
    const labels = configs[type].labels;
    let htmlHead = '<tr>';
    labels.forEach(l => htmlHead += `<th>${l}</th>`);
    htmlHead += '<th>ACTIONS</th></tr>';
    document.getElementById('entete-tableau').innerHTML = htmlHead;

    try {
        const res = await fetch(configs[type].url);
        donnees = await res.json();
        page = 1;
        afficherTableau();
    } catch(e) { alert("Erreur de connexion API"); }
}

function afficherTableau() {
    const tbody = document.getElementById('corps-tableau');
    tbody.innerHTML = '';
   
    
    const recherche = document.getElementById('recherche').value.toLowerCase();
    const filtre = donnees.filter(d => JSON.stringify(d).toLowerCase().includes(recherche));
   
    
    const debut = (page - 1) * parPage;
    const fin = debut + parPage;
    const pageData = filtre.slice(debut, fin);

    const cols = configs[entiteActuelle].cols;

    pageData.forEach(item => {
        let tr = '<tr>';
        cols.forEach(key => {
            let val = item[key];
            if(key === 'completed') {
                val = val ? '<span class="badge bg-success">Rendu</span>' : '<span class="badge bg-warning text-dark">En cours</span>';
            }
            if(key === 'url') {
                val = `<img src="${val}" width="40" height="40" class="rounded shadow-sm">`;
            }
            tr += `<td>${val}</td>`;
        });
        tr += `<td>
            <button class="btn btn-sm btn-info text-white" onclick="details(${item.id})"><i class="fas fa-eye"></i></button>
            <button class="btn btn-sm btn-warning text-white" onclick="ouvrirModal(${item.id})"><i class="fas fa-pen"></i></button>
            <button class="btn btn-sm btn-danger" onclick="supprimer(${item.id})"><i class="fas fa-trash"></i></button>
        </td></tr>`;
        tbody.innerHTML += tr;
    });

    document.getElementById('info-page').innerText = `Page ${page} / ${Math.ceil(filtre.length / parPage)}`;
}

function changerPage(dir) {
    page += dir;
    if(page < 1) page = 1;
    afficherTableau();
}

function filtrer() { page = 1; afficherTableau(); }

function exporterCSV() {
    let csv = "data:text/csv;charset=utf-8," + configs[entiteActuelle].labels.join(",") + "\n";
    donnees.forEach(row => {
        let ligne = configs[entiteActuelle].cols.map(c => row[c]).join(",");
        csv += ligne + "\n";
    });
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = `export_${entiteActuelle}.csv`;
    link.click();
}

function exporterPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(`Rapport Bibliothèque : ${configs[entiteActuelle].titre}`, 14, 20);
   
    const headers = [configs[entiteActuelle].labels];
    const data = donnees.slice(0, 40).map(row => configs[entiteActuelle].cols.map(c => row[c]));

    doc.autoTable({
        head: headers,
        body: data,
        startY: 30,
        theme: 'grid'
    });
    doc.save(`rapport_${entiteActuelle}.pdf`);
}

function supprimer(id) {
    if(confirm("Confirmer la suppression ?")) {
        donnees = donnees.filter(d => d.id !== id);
        afficherTableau();
    }
}

function ouvrirModal(id = null) {
    const form = document.getElementById('champs-form');
    form.innerHTML = '';
    const item = id ? donnees.find(d => d.id === id) : {};
   
    configs[entiteActuelle].cols.forEach(key => {
        if(key !== 'id' && key !== 'url' && key !== 'completed') {
            form.innerHTML += `<div class="mb-3"><label class="form-label text-capitalize">${key}</label><input class="form-control" value="${item[key] || ''}"></div>`;
        }
    });
    modal.show();
}

function sauvegarder() { alert("Modification enregistrée (Simulation)"); modal.hide(); }
function details(id) { alert("Détails complets de l'élément #" + id); }

function chargerGraphiques() {
    new Chart(document.getElementById('chart1'), {
        type: 'line',
        data: {
            labels: ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin'],
            datasets: [{ label: 'Livres Empruntés', data: [65, 59, 80, 81, 56, 120], borderColor: '#3498db', tension: 0.3 }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });

    new Chart(document.getElementById('chart2'), {
        type: 'doughnut',
        data: {
            labels: ['Romans', 'Science', 'Histoire', 'BD'],
            datasets: [{ data: [300, 50, 100, 150], backgroundColor: ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71'] }]
        }
    });


    new Chart(document.getElementById('chart3'), {
        type: 'bar',
        data: { labels: ['Neuf', 'Bon état', 'Abîmé'], datasets: [{ label: 'État', data: [1200, 500, 100], backgroundColor: '#9b59b6' }] }
    });

    
    new Chart(document.getElementById('chart4'), {
        type: 'pie',
        data: { labels: ['Actifs', 'Inactifs'], datasets: [{ data: [85, 15], backgroundColor: ['#2ecc71', '#95a5a6'] }] }
    });

    
    new Chart(document.getElementById('chart5'), {
        type: 'polarArea',
        data: { labels: ['Nord', 'Sud', 'Est', 'Ouest'], datasets: [{ data: [11, 16, 7, 3], backgroundColor: ['#e67e22', '#16a085', '#2980b9', '#8e44ad'] }] }
    });
}