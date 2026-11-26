let cart = JSON.parse(
  localStorage.getItem('fashotf_cart') || '[]'
);

function formatCOP(value) {
  const n = Number(value || 0);
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(n);
}

function updateCartCount() {
  const count = cart.reduce((acc, i) => acc + i.qty, 0);
  document.querySelectorAll('#cartCount').forEach(el => {
    el.textContent = count;
  });
}

function addToCart(product) {
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  localStorage.setItem('fashotf_cart', JSON.stringify(cart));
  updateCartCount();
  showToast(`${product.name} agregado al carrito`, 'fa-cart-shopping');
}

window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  }
});

function showToast(msg, icon = 'fa-circle-check') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <i class="fa-solid ${icon} toast-icon"></i>
    <span>${msg}</span>
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

function filterCat(el, cat) {
  document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  if (typeof renderProducts === 'function') {
    renderProducts(cat);
  }
}

function toggleMobile() {
  const links = document.querySelector('.nav-links');
  if (!links) return;

  if (links.style.display === 'flex') {
    links.style.cssText = '';
    links.style.display = 'none';
  } else {
    links.style.cssText = `
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 70px;
      left: 0;
      right: 0;
      background: rgba(10,10,15,0.98);
      padding: 20px;
      gap: 8px;
      z-index: 999;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    `;
  }
}

window.addEventListener('resize', () => {
  const links = document.querySelector('.nav-links');
  if (links && window.innerWidth > 768) {
    links.style.cssText = '';
  }
});

function mostrarLegal(tipo) {
  const modal = document.getElementById('modalLegal');
  const titulo = document.getElementById('tituloLegal');
  const texto = document.getElementById('textoLegal');
  if (!modal || !titulo || !texto) return;

  if (tipo === 'terminos') {
    titulo.textContent = 'Términos y condiciones';
    texto.innerHTML = `
      <p>Bienvenido a Fashotf, una plataforma digital destinada a facilitar la solicitud y gestión de pedidos de comida.</p>
      <p>El usuario debe proporcionar información correcta y actualizada al momento de registrarse y realizar un pedido.</p>
      <p>Los tiempos de entrega pueden variar dependiendo de la disponibilidad del restaurante, ubicación, tráfico y repartidores.</p>
    `;
  } else if (tipo === 'privacidad') {
    titulo.textContent = 'Política de privacidad';
    texto.innerHTML = `
      <p>En Fashotf valoramos la privacidad y seguridad de nuestros usuarios.</p>
      <p>Los datos proporcionados se utilizan para gestionar cuentas, procesar pedidos y facilitar entregas.</p>
    `;
  } else if (tipo === 'cookies') {
    titulo.textContent = 'Política de cookies';
    texto.innerHTML = `
      <p>Fashotf utiliza cookies y tecnologías similares para mejorar la experiencia de navegación.</p>
    `;
  }

  modal.style.display = 'flex';
}

function cerrarLegal() {
  const modal = document.getElementById('modalLegal');
  if (modal) modal.style.display = 'none';
}

window.addEventListener('click', (event) => {
  const modal = document.getElementById('modalLegal');
  if (modal && event.target === modal) {
    modal.style.display = 'none';
  }
});

const AVATAR_SIN_FOTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="60" fill="#232438"/>
      <circle cx="60" cy="46" r="20" fill="#6b6f93"/>
      <path d="M24 102c4-18 19-28 36-28s32 10 36 28" fill="#6b6f93"/>
    </svg>`
  );

function obtenerUsuarioSesion() {
  const usuarioRaw = sessionStorage.getItem('usuarioFashotf');
  if (!usuarioRaw || usuarioRaw === 'null' || usuarioRaw === 'undefined') return null;
  try {
    return JSON.parse(usuarioRaw);
  } catch (e) {
    return null;
  }
}

function obtenerIdUsuarioSesion() {
  const u = obtenerUsuarioSesion();
  return u?.idUsuario || u?.id || null;
}

function guardarSesionFashotf(data) {
  if (data && data.usuario) {
    sessionStorage.setItem('usuarioFashotf', JSON.stringify(data.usuario));
  }
  if (data && data.idCliente) {
    sessionStorage.setItem('idClienteFashotf', String(data.idCliente));
  }
  if (data && data.idRepartidor) {
    sessionStorage.setItem('idRepartidorFashotf', String(data.idRepartidor));
  }
  if (data && data.idAdmin) {
    sessionStorage.setItem('idAdminFashotf', String(data.idAdmin));
  }
  actualizarNavbarSesion();
  actualizarImagenMiCuenta();
}

function cerrarSesionFashotf() {
  sessionStorage.removeItem('usuarioFashotf');
  sessionStorage.removeItem('idClienteFashotf');
  sessionStorage.removeItem('idRepartidorFashotf');
  sessionStorage.removeItem('idAdminFashotf');
  sessionStorage.removeItem('direccionesFashotf');
  actualizarNavbarSesion();
  actualizarImagenMiCuenta();
  showToast('Sesión cerrada', 'fa-right-from-bracket');
}

function actualizarNavbarSesion() {
  const estaLogueado = Boolean(obtenerUsuarioSesion());
  document.querySelectorAll('.btn-login, a[href="/login"]').forEach(el => {
    if (el.closest('.nav-actions') || el.classList.contains('btn-login')) {
      el.style.display = estaLogueado ? 'none' : '';
    }
  });
}

function obtenerImgCuenta() {
  return document.querySelector('.client-avatar-img, #imagenMiCuenta');
}

function guardarFotoPerfilSesion(dataUrl) {
  const usuario = obtenerUsuarioSesion() || {};
  if (dataUrl) {
    usuario.fotoUrl = dataUrl;
  } else {
    delete usuario.fotoUrl;
  }
  sessionStorage.setItem('usuarioFashotf', JSON.stringify(usuario));
}

function eliminarImagenMiCuenta() {
  const imgCuenta = obtenerImgCuenta();
  if (!imgCuenta) return;
  guardarFotoPerfilSesion(null);
  imgCuenta.src = AVATAR_SIN_FOTO;
  imgCuenta.style.display = '';
  showToast('Imagen eliminada', 'fa-trash');
}

function insertarControlesImagenMiCuenta(imgCuenta) {
  if (!imgCuenta || !imgCuenta.parentElement) return;
  if (document.getElementById('controlesFotoMiCuenta')) return;

  let inputFile = document.getElementById('inputFotoMiCuenta');
  if (!inputFile) {
    inputFile = document.createElement('input');
    inputFile.type = 'file';
    inputFile.id = 'inputFotoMiCuenta';
    inputFile.accept = 'image/*';
    inputFile.style.display = 'none';

    inputFile.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!result) return;
        guardarFotoPerfilSesion(result);
        imgCuenta.src = result;
        imgCuenta.style.display = '';
        showToast('Imagen actualizada', 'fa-image');
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    document.body.appendChild(inputFile);
  }

  const controls = document.createElement('div');
  controls.id = 'controlesFotoMiCuenta';
  controls.style.cssText = `
    display: flex;
    gap: 8px;
    justify-content: center;
    margin-top: 10px;
    margin-bottom: 10px;
    flex-wrap: wrap;
  `;

  const btnAgregar = document.createElement('button');
  btnAgregar.type = 'button';
  btnAgregar.innerHTML = '<i class="fa-solid fa-plus"></i> Agregar';
  btnAgregar.style.cssText = `
    padding: 6px 12px;
    border-radius: 8px;
    border: none;
    background: #ff5a1f;
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  `;
  btnAgregar.addEventListener('click', (e) => {
    e.preventDefault();
    inputFile.click();
  });

  const btnEliminar = document.createElement('button');
  btnEliminar.type = 'button';
  btnEliminar.innerHTML = '<i class="fa-solid fa-trash"></i> Eliminar';
  btnEliminar.style.cssText = `
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid rgba(255,255,255,0.18);
    background: rgba(255,255,255,0.06);
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  `;
  btnEliminar.addEventListener('click', (e) => {
    e.preventDefault();
    eliminarImagenMiCuenta();
  });

  controls.appendChild(btnAgregar);
  controls.appendChild(btnEliminar);
  imgCuenta.insertAdjacentElement('afterend', controls);
}

function actualizarImagenMiCuenta() {
  const imgCuenta = obtenerImgCuenta();
  if (!imgCuenta) return;

  insertarControlesImagenMiCuenta(imgCuenta);

  const usuario = obtenerUsuarioSesion();
  if (usuario && usuario.fotoUrl) {
    imgCuenta.src = usuario.fotoUrl;
  }
  imgCuenta.style.display = '';
}

let direccionesCache = [];

async function cargarDireccionesDesdeBD() {
  const idUsuario = obtenerIdUsuarioSesion();
  if (!idUsuario) {
    direccionesCache = [];
    renderizarDireccionesMiCuenta();
    return;
  }

  try {
    const res = await fetch(`/api/direcciones/usuario/${idUsuario}`, {
      credentials: 'include'
    });
    if (res.ok) {
      const lista = await res.json();
      direccionesCache = Array.isArray(lista) ? lista : [];
      sessionStorage.setItem('direccionesFashotf', JSON.stringify(direccionesCache));
    }
  } catch (err) {
    console.error('Error cargando direcciones desde BD:', err);
  }

  renderizarDireccionesMiCuenta();
}

async function eliminarDireccionFashotf(indice) {
  const dir = direccionesCache[indice];
  if (!dir) return;

  if (!dir.idDireccion) {
    direccionesCache.splice(indice, 1);
    renderizarDireccionesMiCuenta();
    return;
  }

  try {
    const res = await fetch(`/api/direcciones/${dir.idDireccion}`, {
      method: 'DELETE',
      credentials: 'include'
    });

    if (res.ok) {
      showToast('Dirección eliminada de la base de datos', 'fa-trash');
      await cargarDireccionesDesdeBD();
    } else {
      showToast('No se pudo eliminar la dirección', 'fa-circle-exclamation');
    }
  } catch (err) {
    console.error('Error eliminando dirección:', err);
    showToast('Error de conexión con el servidor', 'fa-circle-exclamation');
  }
}

function abrirModalDireccion(indice = null) {
  const esEdicion = indice !== null && direccionesCache[indice] !== undefined;
  const actual = esEdicion
    ? direccionesCache[indice]
    : { titulo: '', detalle: '', ciudad: 'Bogotá', icono: 'fa-location-dot section-icon-orange' };

  let overlay = document.getElementById('modalDireccionFashotf');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'modalDireccionFashotf';
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.72);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      padding: 16px;
    `;
    overlay.innerHTML = `
      <div style="
        width: 100%;
        max-width: 420px;
        background: #171826;
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 14px;
        padding: 22px;
        color: #fff;
      ">
        <h3 id="tituloModalDir" style="margin: 0 0 14px; font-size: 18px;"></h3>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          <label style="font-size: 12px; color: #b5b8d0;">
            Etiqueta (Ej: Casa, Oficina)
            <input id="inputDirTitulo" type="text" style="
              width: 100%; margin-top: 4px; padding: 9px 11px;
              border-radius: 8px; border: 1px solid rgba(255,255,255,0.14);
              background: #222438; color: #fff; box-sizing: border-box;
            " />
          </label>
          <label style="font-size: 12px; color: #b5b8d0;">
            Dirección / Detalle
            <input id="inputDirDetalle" type="text" style="
              width: 100%; margin-top: 4px; padding: 9px 11px;
              border-radius: 8px; border: 1px solid rgba(255,255,255,0.14);
              background: #222438; color: #fff; box-sizing: border-box;
            " />
          </label>
          <label style="font-size: 12px; color: #b5b8d0;">
            Ciudad
            <input id="inputDirCiudad" type="text" style="
              width: 100%; margin-top: 4px; padding: 9px 11px;
              border-radius: 8px; border: 1px solid rgba(255,255,255,0.14);
              background: #222438; color: #fff; box-sizing: border-box;
            " />
          </label>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px;">
          <button id="btnCancelarDir" type="button" style="
            padding: 8px 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.18);
            background: transparent; color: #fff; cursor: pointer;
          ">Cancelar</button>
          <button id="btnGuardarDir" type="button" style="
            padding: 8px 16px; border-radius: 8px; border: none;
            background: #ff5a1f; color: #fff; font-weight: 600; cursor: pointer;
          ">Guardar</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  overlay.dataset.editIndex = esEdicion ? String(indice) : '';
  overlay.querySelector('#tituloModalDir').textContent = esEdicion
    ? 'Editar dirección'
    : 'Nueva dirección';
  overlay.querySelector('#inputDirTitulo').value = actual.titulo || '';
  overlay.querySelector('#inputDirDetalle').value = actual.detalle || '';
  overlay.querySelector('#inputDirCiudad').value = actual.ciudad || 'Bogotá';
  overlay.style.display = 'flex';

  overlay.querySelector('#btnCancelarDir').onclick = () => {
    overlay.style.display = 'none';
  };

  overlay.querySelector('#btnGuardarDir').onclick = async () => {
    const tituloVal = overlay.querySelector('#inputDirTitulo').value.trim();
    const detalleVal = overlay.querySelector('#inputDirDetalle').value.trim();
    const ciudadVal = overlay.querySelector('#inputDirCiudad').value.trim() || 'Bogotá';

    if (!tituloVal || !detalleVal) {
      showToast('Completa la etiqueta y la dirección', 'fa-circle-exclamation');
      return;
    }

    const idUsuario = obtenerIdUsuarioSesion();
    if (!idUsuario) {
      showToast('Inicia sesión para guardar direcciones', 'fa-circle-exclamation');
      return;
    }

    const idxStr = overlay.dataset.editIndex;
    try {
      if (idxStr !== '') {
        const idx = Number(idxStr);
        const dirActual = direccionesCache[idx];
        const res = await fetch(`/api/direcciones/${dirActual.idDireccion}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            idUsuario,
            titulo: tituloVal,
            detalle: detalleVal,
            ciudad: ciudadVal
          })
        });
        if (!res.ok) {
          showToast('No se pudo actualizar la dirección', 'fa-circle-exclamation');
          return;
        }
        showToast('Dirección actualizada en la base de datos', 'fa-circle-check');
      } else {
        const res = await fetch('/api/direcciones', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            idUsuario,
            titulo: tituloVal,
            detalle: detalleVal,
            ciudad: ciudadVal,
            icono: 'fa-location-dot section-icon-orange'
          })
        });
        if (!res.ok) {
          showToast('No se pudo guardar la dirección', 'fa-circle-exclamation');
          return;
        }
        showToast('Dirección guardada en la base de datos', 'fa-circle-check');
      }

      overlay.style.display = 'none';
      await cargarDireccionesDesdeBD();
    } catch (err) {
      console.error('Error guardando dirección en BD:', err);
      showToast('Error de conexión con el servidor', 'fa-circle-exclamation');
    }
  };
}

function renderizarDireccionesMiCuenta() {
  const stack = document.querySelector('#tab-direcciones .client-stack');
  if (!stack) return;

  stack.innerHTML = '';

  if (direccionesCache.length === 0) {
    stack.innerHTML = `
      <div style="padding: 18px; text-align: center; color: #9aa0b8;">
        No tienes direcciones guardadas. Haz clic en <strong>Nueva Dirección</strong> para agregar una.
      </div>
    `;
  } else {
    direccionesCache.forEach((dir, idx) => {
      const card = document.createElement('div');
      card.className = 'client-address-card';

      const info = document.createElement('div');
      const iconClass = dir.icono || 'fa-location-dot section-icon-orange';
      info.innerHTML = `
        <div class="client-address-name"><i class="fa-solid ${iconClass}"></i> ${dir.titulo}</div>
        <div class="client-address-meta">${dir.detalle} · ${dir.ciudad}</div>
      `;

      const acciones = document.createElement('div');
      acciones.style.cssText = 'display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0;';

      const btnEdit = document.createElement('button');
      btnEdit.type = 'button';
      btnEdit.className = 'btn-secondary client-secondary-btn';
      btnEdit.textContent = 'Editar';
      btnEdit.onclick = (e) => {
        e.preventDefault();
        abrirModalDireccion(idx);
      };

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.textContent = 'Eliminar';
      btnDel.style.cssText = `
        padding: 6px 12px;
        border-radius: 8px;
        border: 1px solid rgba(255, 77, 77, 0.35);
        background: rgba(255, 77, 77, 0.12);
        color: #ff7b7b;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      `;
      btnDel.onclick = (e) => {
        e.preventDefault();
        eliminarDireccionFashotf(idx);
      };

      acciones.appendChild(btnEdit);
      acciones.appendChild(btnDel);

      card.appendChild(info);
      card.appendChild(acciones);
      stack.appendChild(card);
    });
  }

  const btnNueva = document.querySelector('#tab-direcciones .client-card-title button');
  if (btnNueva) {
    btnNueva.type = 'button';
    btnNueva.onclick = (e) => {
      e.preventDefault();
      abrirModalDireccion(null);
    };
  }
}

async function guardarDatosPersonalesPerfil() {
  const inputNombrePerfil = document.getElementById('inputNombre');
  const inputEmailPerfil = document.getElementById('inputEmail');
  const inputTelefonoPerfil = document.getElementById('inputTelefono');

  const idUsuario = obtenerIdUsuarioSesion();
  if (!idUsuario) {
    showToast('No se encontró el ID del usuario en sesión', 'fa-circle-exclamation');
    return;
  }

  const payloadPerfil = {
    nombre: inputNombrePerfil ? inputNombrePerfil.value.trim() : '',
    correo: inputEmailPerfil ? inputEmailPerfil.value.trim().toLowerCase() : '',
    telefono: inputTelefonoPerfil ? inputTelefonoPerfil.value.trim() : ''
  };

  try {
    const res = await fetch(`/api/usuarios/${idUsuario}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payloadPerfil)
    });

    const data = await res.json();

    if (res.ok && data.usuario) {
      const actualPrevio = obtenerUsuarioSesion();
      if (actualPrevio && actualPrevio.fotoUrl && !data.usuario.fotoUrl) {
        data.usuario.fotoUrl = actualPrevio.fotoUrl;
      }
      sessionStorage.setItem('usuarioFashotf', JSON.stringify(data.usuario));
      if (typeof syncProfilePreview === 'function') {
        syncProfilePreview();
      }
      showToast('Información actualizada en la base de datos', 'fa-check');
    } else {
      showToast(data.error || 'No se pudieron guardar los cambios', 'fa-circle-exclamation');
    }
  } catch (err) {
    console.error('Error guardando cambios del perfil:', err);
    showToast('Error de conexión con el servidor', 'fa-circle-exclamation');
  }
}

function agregarBotonesGuardarEnSecciones() {
  const secciones = ['tab-perfil', 'tab-direcciones', 'tab-pagos', 'tab-ajustes'];

  secciones.forEach(tabId => {
    const tab = document.getElementById(tabId);
    if (!tab) return;

    const card = tab.querySelector('.client-card') || tab;
    if (card.querySelector('.fashotf-section-save-btn')) return;

    const existingSave = card.querySelector(
      '.client-save-btn, .client-preferences-btn, button[type="submit"]'
    );

    if (existingSave) {
      existingSave.classList.add('fashotf-section-save-btn');
      if (tabId === 'tab-perfil') {
        existingSave.onclick = (e) => {
          e.preventDefault();
          guardarDatosPersonalesPerfil();
        };
      } else if (tabId === 'tab-direcciones') {
        existingSave.onclick = async (e) => {
          e.preventDefault();
          await cargarDireccionesDesdeBD();
          showToast('Direcciones sincronizadas con la base de datos', 'fa-check');
        };
      } else {
        existingSave.onclick = (e) => {
          e.preventDefault();
          showToast('Cambios guardados correctamente', 'fa-check');
        };
      }
      return;
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-primary client-save-btn fashotf-section-save-btn';
    btn.style.marginTop = '18px';
    btn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Guardar Cambios';
    btn.onclick = async (e) => {
      e.preventDefault();
      if (tabId === 'tab-direcciones') {
        await cargarDireccionesDesdeBD();
        showToast('Direcciones sincronizadas con la base de datos', 'fa-check');
      } else {
        showToast('Cambios guardados correctamente', 'fa-check');
      }
    };

    card.appendChild(btn);
  });
}

function getFieldValue(form, selectors) {
  for (const sel of selectors) {
    const el = form.querySelector(sel);
    if (el && el.value !== undefined) {
      return el.value.trim();
    }
  }
  return '';
}

document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;

  const inputNombrePerfil = form.querySelector('#inputNombre');
  const inputEmailPerfil = form.querySelector('#inputEmail');
  if (inputNombrePerfil && inputEmailPerfil) {
    event.preventDefault();
    event.stopImmediatePropagation();
    await guardarDatosPersonalesPerfil();
    return;
  }

  const isRegistroForm =
    form.id === 'registerForm' ||
    form.id === 'registroForm' ||
    form.dataset.auth === 'registro' ||
    (window.location.pathname.includes('/login') &&
      (form.querySelector('input[name="nombre"]') || form.querySelector('#regNombre')));

  const isLoginForm =
    !isRegistroForm &&
    (form.id === 'loginForm' ||
      form.dataset.auth === 'login' ||
      (window.location.pathname.includes('/login') &&
        form.querySelector('input[type="password"]')));

  if (!isLoginForm && !isRegistroForm) return;
  event.preventDefault();

  try {
    if (isRegistroForm) {
      const payload = {
        nombre: getFieldValue(form, ['input[name="nombre"]', '#regNombre', '#nombre']),
        apellido: getFieldValue(form, ['input[name="apellido"]', '#regApellido', '#apellido']),
        correo: getFieldValue(form, ['input[name="correo"]', 'input[name="email"]', '#regEmail', '#correo']),
        telefono: getFieldValue(form, ['input[name="telefono"]', '#regTelefono', '#telefono']),
        contrasena: getFieldValue(form, ['input[name="contrasena"]', 'input[name="password"]', '#regPassword', '#contrasena']),
        idRol: 2
      };

      const res = await fetch('/api/auth/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.usuario) {
        guardarSesionFashotf(data);
        showToast('Registro exitoso', 'fa-circle-check');
        window.location.href = '/menu';
      } else {
        showToast(data.error || 'No se pudo completar el registro', 'fa-circle-exclamation');
      }
      return;
    }

    const correo = getFieldValue(form, [
      'input[name="correo"]',
      'input[name="email"]',
      'input[type="email"]',
      '#loginEmail',
      '#email'
    ]);
    const contrasena = getFieldValue(form, [
      'input[name="contrasena"]',
      'input[name="password"]',
      'input[type="password"]',
      '#loginPassword',
      '#password'
    ]);

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ correo, contrasena })
    });

    const data = await res.json();
    if (res.ok && data.usuario) {
      guardarSesionFashotf(data);
      showToast('Inicio de sesión exitoso', 'fa-circle-check');
      window.location.href = '/menu';
    } else {
      showToast(data.error || 'Credenciales inválidas', 'fa-circle-exclamation');
    }
  } catch (err) {
    console.error('Error en autenticación:', err);
    showToast('Error de conexión con el servidor', 'fa-circle-exclamation');
  }
});

function iniciarMainFashotf() {
  updateCartCount();
  actualizarNavbarSesion();
  actualizarImagenMiCuenta();
  agregarBotonesGuardarEnSecciones();
  cargarDireccionesDesdeBD();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciarMainFashotf);
} else {
  iniciarMainFashotf();
}