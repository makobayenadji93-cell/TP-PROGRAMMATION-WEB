let panier = [];

fetch('../data.json')
    .then(response => response.json())
    .then(produits => {
        afficherProduits(produits);
    });

function afficherProduits(produits) {
    const principale = document.getElementById('principale');
    principale.innerHTML = '';

    for (let i = 0; i < produits.length; i += 3) {
        const ligne = document.createElement('div');
        ligne.classList.add('container');

        for (let j = i; j < i + 3 && j < produits.length; j++) {
            const p = produits[j];
            const carte = document.createElement('div');
            carte.classList.add('image1');
            carte.innerHTML = `
                <img src="${p.image}" alt="${p.nom}">
                <div class="description">
                    <h1>${p.nom}</h1>
                    <p>${p.categorie} — ${p.prix} €</p>
                    <button class="btn-ajouter" data-id="${p.id}">Ajouter au panier</button>
                    <div class="quantite" id="quantite-${p.id}" style="display:none;">
                        <button class="btn-moins" data-id="${p.id}">−</button>
                        <span id="qte-${p.id}">1</span>
                        <button class="btn-plus" data-id="${p.id}">+</button>
                    </div>
                </div>
            `;
            ligne.appendChild(carte);
        }

        principale.appendChild(ligne);
    }

    document.querySelectorAll('.btn-ajouter').forEach(btn => {
        btn.addEventListener('click', function() {
            ajouterAuPanier(parseInt(this.dataset.id));
        });
    });

    document.querySelectorAll('.btn-plus').forEach(btn => {
        btn.addEventListener('click', function() {
            changerQuantite(parseInt(this.dataset.id), 1);
        });
    });

    document.querySelectorAll('.btn-moins').forEach(btn => {
        btn.addEventListener('click', function() {
            changerQuantite(parseInt(this.dataset.id), -1);
        });
    });

    fetch('../data.json')
        .then(r => r.json())
        .then(data => { window.tousLesProduits = data; });
}

function ajouterAuPanier(id) {
    const existant = panier.find(item => item.id === id);
    if (existant) {
        existant.quantite++;
    } else {
        const produit = window.tousLesProduits.find(p => p.id === id);
        panier.push({ id: produit.id, nom: produit.nom, prix: produit.prix, quantite: 1 });
    }

    document.querySelector(`.btn-ajouter[data-id="${id}"]`).style.display = 'none';
    document.getElementById(`quantite-${id}`).style.display = 'flex';
    document.getElementById(`qte-${id}`).textContent = panier.find(i => i.id === id).quantite;

    mettreAJourPanier();
}

function changerQuantite(id, delta) {
    const item = panier.find(i => i.id === id);
    if (!item) return;

    item.quantite += delta;

    if (item.quantite <= 0) {
        panier = panier.filter(i => i.id !== id);
        document.querySelector(`.btn-ajouter[data-id="${id}"]`).style.display = 'inline-block';
        document.getElementById(`quantite-${id}`).style.display = 'none';
    } else {
        document.getElementById(`qte-${id}`).textContent = item.quantite;
    }

    mettreAJourPanier();
}

function mettreAJourPanier() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const cartCount = document.getElementById('cart-count');

    cartCount.textContent = panier.reduce((acc, i) => acc + i.quantite, 0);

    if (panier.length === 0) {
        cartItems.innerHTML = '<p>Votre panier est vide.</p>';
        cartTotal.style.display = 'none';
        return;
    }

    let html = '';
    let total = 0;

    panier.forEach(item => {
        const sousTotal = item.prix * item.quantite;
        total += sousTotal;
        html += `
            <div class="cart-item">
                <span>${item.nom}</span>
                <span>${item.quantite} x ${item.prix} € = ${sousTotal.toFixed(2)} €</span>
                <button class="btn-retirer" data-id="${item.id}">✕</button>
            </div>
        `;
    });

    cartItems.innerHTML = html;
    document.getElementById('total-price').textContent = total.toFixed(2);
    cartTotal.style.display = 'block';

    document.querySelectorAll('.btn-retirer').forEach(btn => {
        btn.addEventListener('click', function() {
            retirerDuPanier(parseInt(this.dataset.id));
        });
    });
}

function retirerDuPanier(id) {
    panier = panier.filter(i => i.id !== id);
    document.querySelector(`.btn-ajouter[data-id="${id}"]`).style.display = 'inline-block';
    document.getElementById(`quantite-${id}`).style.display = 'none';
    mettreAJourPanier();
}

document.getElementById('btn-confirmer').addEventListener('click', function() {
    const modal = document.getElementById('modal');
    const modalItems = document.getElementById('modal-items');
    let html = '';
    let total = 0;

    panier.forEach(item => {
        const sousTotal = item.prix * item.quantite;
        total += sousTotal;
        html += `<p>${item.nom} x${item.quantite} — ${sousTotal.toFixed(2)} €</p>`;
    });

    modalItems.innerHTML = html;
    document.getElementById('modal-total').textContent = total.toFixed(2);
    modal.style.display = 'flex';
});

document.getElementById('btn-nouvelle-commande').addEventListener('click', function() {
    panier = [];
    document.getElementById('modal').style.display = 'none';
    mettreAJourPanier();
    document.querySelectorAll('.btn-ajouter').forEach(btn => btn.style.display = 'inline-block');
    document.querySelectorAll('.quantite').forEach(div => div.style.display = 'none');
});