const api = 'https://dummyjson.com/products';

let pagina = 1;
let limite = 12;
let busqueda = '';
let total = 0;

const lista = document.getElementById('lista');
const btnAnt = document.getElementById('btnAnt');
const btnSig = document.getElementById('btnSig');
const txtPagina = document.getElementById('txtPagina');
const inputBuscar = document.getElementById('inputBuscar');
const btnBuscar = document.getElementById('btnBuscar');

const modal = document.getElementById('modal');
const detalle = document.getElementById('detalle');
const cerrarModal = document.getElementById('cerrarModal');

document.addEventListener('DOMContentLoaded', cargarProductos);

btnBuscar.onclick = function(){
    busqueda = inputBuscar.value.trim();
    pagina = 1;
    cargarProductos();
};

btnAnt.onclick = () => cambiarPagina(-1);
btnSig.onclick = () => cambiarPagina(1);

cerrarModal.onclick = () => modal.classList.add('oculto');
modal.onclick = e => { if(e.target === modal) modal.classList.add('oculto'); };

async function cargarProductos(){
    lista.innerHTML = '';

    let skip = (pagina - 1) * limite;
    let url = api + '?limit=' + limite + '&skip=' + skip;

    if(busqueda !== ''){
        url = api + '/search?q=' + busqueda + '&limit=' + limite + '&skip=' + skip;
    }

    const res = await fetch(url);
    const data = await res.json();
    total = data.total;

    data.products.forEach(p => crearItem(p));
    actualizarPaginacion();
}

function crearItem(p){
    const div = document.createElement('div');
    div.className = 'item';

    div.innerHTML = `
        <img src="${p.thumbnail}">
        <div class="info">
            <h3>${p.title}</h3>
            <p>${p.description}</p>
            <div class="meta">
                <span>${p.category}</span>
                <span>Rating ${p.rating}/5</span>
                <span class="precio">$${p.price}</span>
            </div>
        </div>
    `;

    div.onclick = () => verDetalle(p.id);
    lista.appendChild(div);
}

async function verDetalle(id){
    modal.classList.remove('oculto');
    detalle.innerHTML = 'Cargando...';

    const res = await fetch(api + '/' + id);
    const p = await res.json();

    let opiniones = '<p>No hay opiniones</p>';

    if(p.reviews && p.reviews.length > 0){
        opiniones = '';
        p.reviews.forEach(r => {
            opiniones += `
                <div class="opinion">
                    <strong>${r.reviewerName}</strong>
                    <div>Rating ${r.rating}/5</div>
                    <p>${r.comment}</p>
                </div>
            `;
        });
    }

    detalle.innerHTML = `
        <img src="${p.images[0]}">
        <h2>${p.title}</h2>
        <p>${p.description}</p>
        <p><strong>Marca:</strong> ${p.brand}</p>
        <p><strong>Precio:</strong> $${p.price}</p>
        <p><strong>Rating:</strong> ${p.rating}/5</p>
        <h3>Opiniones</h3>
        ${opiniones}
    `;
}

function cambiarPagina(v){
    pagina += v;
    cargarProductos();
}

function actualizarPaginacion(){
    txtPagina.innerText = 'Pagina ' + pagina;
    btnAnt.disabled = pagina === 1;
    btnSig.disabled = pagina >= Math.ceil(total / limite);
}
