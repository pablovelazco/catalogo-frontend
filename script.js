// ======================================================
// CONFIGURACIÓN
// ======================================================

const API_URL = "http://localhost:8080";


// ======================================================
// LOGIN
// ======================================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const username =
            document.getElementById("username").value.trim();

        const password =
            document.getElementById("password").value.trim();

        const mensaje =
            document.getElementById("loginMensaje");

        mensaje.innerHTML = "Iniciando sesión...";

        try {

            const respuesta = await fetch(
                `${API_URL}/api/auth`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                }
            );

            const datos = await respuesta.json();

            console.log("Respuesta login:", datos);

            if (!respuesta.ok) {

                mensaje.innerHTML =
                    "❌ Usuario o contraseña incorrectos";

                return;
            }

            localStorage.setItem(
                "token",
                datos.token
            );

            localStorage.setItem(
                "usuario",
                datos.username
            );

            localStorage.setItem(
                "rol",
                datos.rol
            );

            mensaje.innerHTML =
                "✅ Inicio de sesión correcto";

            setTimeout(function() {

                window.location.href =
                    "index.html";

            }, 500);

        } catch (error) {

            console.error(
                "Error login:",
                error
            );

            mensaje.innerHTML =
                "❌ No se pudo conectar con el servidor";
        }

    });

}


// ======================================================
// CATEGORÍAS - LISTAR
// ======================================================

async function cargarCategorias() {

    const tabla =
        document.getElementById("tablaCategorias");

    if (!tabla) {
        return;
    }

    try {

        console.log(
            "Consultando:",
            `${API_URL}/api/categorias`
        );

        const respuesta = await fetch(
            `${API_URL}/api/categorias`
        );

        console.log(
            "Estado categorías:",
            respuesta.status
        );

        if (!respuesta.ok) {

            throw new Error(
                "HTTP " + respuesta.status
            );
        }

        const categorias =
            await respuesta.json();

        tabla.innerHTML = "";

        if (categorias.length === 0) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="4">
                        No hay categorías registradas
                    </td>
                </tr>
            `;

            return;
        }

        categorias.forEach(categoria => {

            const fila =
                document.createElement("tr");

            fila.innerHTML = `

                <td>${categoria.id}</td>

                <td>${categoria.nombre}</td>

                <td>
                    ${categoria.descripcion || ""}
                </td>

                <td>

                    <button
                        class="btn-edit"
                        onclick="editarCategoria(${categoria.id})">

                        Editar

                    </button>

                    <button
                        class="btn-delete"
                        onclick="eliminarCategoria(${categoria.id})">

                        Eliminar

                    </button>

                </td>
            `;

            tabla.appendChild(fila);

        });

    } catch (error) {

        console.error(
            "ERROR CATEGORÍAS:",
            error
        );

        tabla.innerHTML = `

            <tr>

                <td colspan="4">

                    ❌ Error al conectar con el backend

                    <br><br>

                    Verifique que Spring Boot esté ejecutándose.

                </td>

            </tr>

        `;
    }
}


// ======================================================
// MOSTRAR FORMULARIO CATEGORÍA
// ======================================================

function mostrarFormularioCategoria() {

    document
        .getElementById("formCategoria")
        .classList
        .remove("hidden");

    document
        .getElementById("tituloFormCategoria")
        .innerText =
        "Nueva categoría";

    document
        .getElementById("categoriaId")
        .value = "";

    document
        .getElementById("categoriaNombre")
        .value = "";

    document
        .getElementById("categoriaDescripcion")
        .value = "";
}


// ======================================================
// CANCELAR CATEGORÍA
// ======================================================

function cancelarCategoria() {

    document
        .getElementById("formCategoria")
        .classList
        .add("hidden");
}


// ======================================================
// GUARDAR CATEGORÍA
// ======================================================

async function guardarCategoria() {

    const id =
        document
        .getElementById("categoriaId")
        .value;

    const nombre =
        document
        .getElementById("categoriaNombre")
        .value
        .trim();

    const descripcion =
        document
        .getElementById("categoriaDescripcion")
        .value
        .trim();

    if (!nombre) {

        alert(
            "Ingrese el nombre de la categoría"
        );

        return;
    }

    const categoria = {

        nombre: nombre,

        descripcion: descripcion

    };

    try {

        let respuesta;

        if (id) {

            respuesta = await fetch(

                `${API_URL}/api/categorias/${id}`,

                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(categoria)
                }
            );

        } else {

            respuesta = await fetch(

                `${API_URL}/api/categorias`,

                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(categoria)
                }
            );
        }

        if (!respuesta.ok) {

            throw new Error(
                "HTTP " + respuesta.status
            );
        }

        alert(
            id
                ? "Categoría actualizada"
                : "Categoría creada"
        );

        cancelarCategoria();

        cargarCategorias();

    } catch (error) {

        console.error(
            "ERROR GUARDANDO:",
            error
        );

        alert(
            "Error al guardar categoría"
        );
    }
}


// ======================================================
// EDITAR CATEGORÍA
// ======================================================

async function editarCategoria(id) {

    try {

        const respuesta =
            await fetch(
                `${API_URL}/api/categorias/${id}`
            );

        if (!respuesta.ok) {

            throw new Error(
                "HTTP " + respuesta.status
            );
        }

        const categoria =
            await respuesta.json();

        document
            .getElementById("formCategoria")
            .classList
            .remove("hidden");

        document
            .getElementById("tituloFormCategoria")
            .innerText =
            "Editar categoría";

        document
            .getElementById("categoriaId")
            .value =
            categoria.id;

        document
            .getElementById("categoriaNombre")
            .value =
            categoria.nombre;

        document
            .getElementById("categoriaDescripcion")
            .value =
            categoria.descripcion || "";

    } catch (error) {

        console.error(error);

        alert(
            "No se pudo cargar la categoría"
        );
    }
}


// ======================================================
// ELIMINAR CATEGORÍA
// ======================================================

async function eliminarCategoria(id) {

    if (!confirm(
        "¿Desea eliminar esta categoría?"
    )) {

        return;
    }

    try {

        const respuesta =
            await fetch(
                `${API_URL}/api/categorias/${id}`,
                {
                    method: "DELETE"
                }
            );

        if (!respuesta.ok) {

            throw new Error(
                "HTTP " + respuesta.status
            );
        }

        alert(
            "Categoría eliminada"
        );

        cargarCategorias();

    } catch (error) {

        console.error(error);

        alert(
            "No se pudo eliminar la categoría"
        );
    }
}


// ======================================================
// CARGAR CATEGORÍAS EN PRODUCTOS
// ======================================================

async function cargarCategoriasParaProducto() {

    const select =
        document.getElementById(
            "productoCategoria"
        );

    if (!select) {
        return;
    }

    try {

        const respuesta =
            await fetch(
                `${API_URL}/api/categorias`
            );

        if (!respuesta.ok) {

            throw new Error(
                "HTTP " + respuesta.status
            );
        }

        const categorias =
            await respuesta.json();

        select.innerHTML = `
            <option value="">
                Seleccione una categoría
            </option>
        `;

        categorias.forEach(categoria => {

            const option =
                document.createElement("option");

            option.value =
                categoria.id;

            option.textContent =
                categoria.nombre;

            select.appendChild(option);

        });

    } catch (error) {

        console.error(
            "Error cargando categorías:",
            error
        );

        alert(
            "No se pudieron cargar las categorías"
        );
    }
}


// ======================================================
// MOSTRAR FORMULARIO PRODUCTO
// ======================================================

function mostrarFormularioProducto() {

    const formulario =
        document.getElementById("formProducto");

    formulario.classList.remove("hidden");

    document
        .getElementById("tituloFormProducto")
        .innerText =
        "Nuevo producto";

    document
        .getElementById("productoId")
        .value = "";

    document
        .getElementById("productoNombre")
        .value = "";

    document
        .getElementById("productoPrecio")
        .value = "";

    document
        .getElementById("productoStock")
        .value = "";

    document
        .getElementById("productoCategoria")
        .value = "";
}


// ======================================================
// CANCELAR PRODUCTO
// ======================================================

function cancelarProducto() {

    document
        .getElementById("formProducto")
        .classList
        .add("hidden");

}


// ======================================================
// GUARDAR / ACTUALIZAR PRODUCTO
// ======================================================

async function guardarProducto() {

    const id =
        document
        .getElementById("productoId")
        .value;

    const nombre =
        document
        .getElementById("productoNombre")
        .value
        .trim();

    const precio =
        document
        .getElementById("productoPrecio")
        .value;

    const stock =
        document
        .getElementById("productoStock")
        .value;

    const categoriaId =
        document
        .getElementById("productoCategoria")
        .value;


    // VALIDACIONES

    if (!nombre) {

        alert(
            "Ingrese el nombre del producto"
        );

        return;
    }

    if (precio === "") {

        alert(
            "Ingrese el precio del producto"
        );

        return;
    }

    if (stock === "") {

        alert(
            "Ingrese el stock del producto"
        );

        return;
    }

    if (!categoriaId) {

        alert(
            "Seleccione una categoría"
        );

        return;
    }


    // OBJETO QUE ESPERA SPRING BOOT

    const producto = {

        nombre: nombre,

        precio: Number(precio),

        stock: Number(stock),

        categoria: {

            id: Number(categoriaId)

        }

    };


    console.log(
        "Producto enviado:",
        producto
    );


    try {

        let respuesta;


        // EDITAR PRODUCTO

        if (id) {

            respuesta =
                await fetch(
                    `${API_URL}/api/productos/${id}`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(producto)
                    }
                );

        }

        // NUEVO PRODUCTO

        else {

            respuesta =
                await fetch(
                    `${API_URL}/api/productos`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(producto)
                    }
                );

        }


        console.log(
            "Estado guardar producto:",
            respuesta.status
        );


        if (!respuesta.ok) {

            const errorTexto =
                await respuesta.text();

            console.error(
                "Respuesta del backend:",
                errorTexto
            );

            throw new Error(
                "HTTP " + respuesta.status
            );

        }


        alert(
            id
                ? "Producto actualizado correctamente"
                : "Producto creado correctamente"
        );


        cancelarProducto();


        // RECARGAR PRODUCTOS

        cargarProductos();

    } catch (error) {

        console.error(
            "ERROR GUARDANDO PRODUCTO:",
            error
        );

        alert(
            "No se pudo guardar el producto"
        );

    }

}


// ======================================================
// EDITAR PRODUCTO
// ======================================================

async function editarProducto(id) {

    try {

        console.log(
            "Editando producto:",
            id
        );


        const respuesta =
            await fetch(
                `${API_URL}/api/productos/${id}`
            );


        if (!respuesta.ok) {

            throw new Error(
                "HTTP " + respuesta.status
            );

        }


        const producto =
            await respuesta.json();


        // MOSTRAR FORMULARIO

        document
            .getElementById("formProducto")
            .classList
            .remove("hidden");


        // CAMBIAR TÍTULO

        document
            .getElementById("tituloFormProducto")
            .innerText =
            "Editar producto";


        // CARGAR DATOS

        document
            .getElementById("productoId")
            .value =
            producto.id;


        document
            .getElementById("productoNombre")
            .value =
            producto.nombre;


        document
            .getElementById("productoPrecio")
            .value =
            producto.precio;


        document
            .getElementById("productoStock")
            .value =
            producto.stock;


        // CARGAR CATEGORÍAS

        await cargarCategoriasParaProducto();


        // SELECCIONAR CATEGORÍA

        if (
            producto.categoria &&
            producto.categoria.id
        ) {

            document
                .getElementById(
                    "productoCategoria"
                )
                .value =
                producto.categoria.id;

        }

    } catch (error) {

        console.error(
            "ERROR EDITANDO PRODUCTO:",
            error
        );

        alert(
            "No se pudo cargar el producto"
        );

    }

}


// ======================================================
// ELIMINAR PRODUCTO
// ======================================================

async function eliminarProducto(id) {

    const confirmar =
        confirm(
            "¿Desea eliminar este producto?"
        );


    if (!confirmar) {

        return;

    }


    try {

        console.log(
            "Eliminando producto:",
            id
        );


        const respuesta =
            await fetch(

                `${API_URL}/api/productos/${id}`,

                {
                    method: "DELETE"
                }

            );


        console.log(
            "Estado eliminar:",
            respuesta.status
        );


        if (!respuesta.ok) {

            const errorTexto =
                await respuesta.text();

            console.error(
                "Respuesta backend:",
                errorTexto
            );

            throw new Error(
                "HTTP " + respuesta.status
            );

        }


        alert(
            "Producto eliminado correctamente"
        );


        // ACTUALIZAR TABLA

        cargarProductos();


    } catch (error) {

        console.error(
            "ERROR ELIMINANDO PRODUCTO:",
            error
        );

        alert(
            "No se pudo eliminar el producto"
        );

    }

}


// ======================================================
// PRODUCTOS - LISTAR
// ======================================================

async function cargarProductos() {

    const tabla =
        document.getElementById(
            "tablaProductos"
        );

    if (!tabla) {
        return;
    }

    try {

        console.log(
            "Consultando productos..."
        );


        const respuesta =
            await fetch(
                `${API_URL}/api/productos`
            );


        console.log(
            "Estado productos:",
            respuesta.status
        );


        if (!respuesta.ok) {

            throw new Error(
                "HTTP " + respuesta.status
            );

        }


        const productos =
            await respuesta.json();


        tabla.innerHTML = "";


        if (productos.length === 0) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="6">
                        No hay productos registrados
                    </td>
                </tr>
            `;

            return;

        }


        productos.forEach(producto => {

            const fila =
                document.createElement("tr");


            fila.innerHTML = `

                <td>
                    ${producto.id}
                </td>

                <td>
                    ${producto.nombre}
                </td>

                <td>
                    S/ ${producto.precio}
                </td>

                <td>
                    ${producto.stock}
                </td>

                <td>
                    ${
                        producto.categoria
                        ? producto.categoria.nombre
                        : ""
                    }
                </td>

                <td>

                    <button
                        class="btn-edit"
                        onclick="editarProducto(${producto.id})">

                        Editar

                    </button>

                    <button
                        class="btn-delete"
                        onclick="eliminarProducto(${producto.id})">

                        Eliminar

                    </button>

                </td>

            `;


            tabla.appendChild(fila);

        });


    } catch (error) {

        console.error(
            "ERROR PRODUCTOS:",
            error
        );


        tabla.innerHTML = `

            <tr>

                <td colspan="6">

                    ❌ Error al conectar con el backend

                    <br><br>

                    Verifique que Spring Boot esté ejecutándose.

                </td>

            </tr>

        `;

    }

}


// ======================================================
// CERRAR SESIÓN
// ======================================================

function cerrarSesion() {

    localStorage.removeItem("token");

    localStorage.removeItem("usuario");

    localStorage.removeItem("rol");

    window.location.href =
        "login.html";

}