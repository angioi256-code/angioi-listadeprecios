const express = require("express");
const fs = require("fs");
const bodyParser = require("body-parser");
const session = require("express-session");

const app = express();
const PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: "angioi_super_secret",
  resave: false,
  saveUninitialized: true
}));

// LISTA PUBLICA
app.get("/", (req, res) => {
  const precios = JSON.parse(fs.readFileSync("precios.json"));
  let html = "<h1>Lista de Precios</h1><ul>";

  precios.forEach(p => {
    html += `<li>${p.nombre} - $${p.precio}</li>`;
  });

  html += "</ul><br/><a href='/admin'>Editar (Admin)</a>";
  res.send(html);
});

// LOGIN ADMIN
app.get("/admin", (req, res) => {
  if (!req.session.logueado) {
    return res.send(`
      <h2>Login Admin</h2>
      <form method="POST" action="/login">
        <input type="password" name="password" placeholder="Contraseña"/>
        <button type="submit">Entrar</button>
      </form>
    `);
  }

  const precios = JSON.parse(fs.readFileSync("precios.json"));
  let html = "<h1>Panel Admin</h1>";

  precios.forEach((p, i) => {
    html += `
      <form method="POST" action="/editar">
        <input type="hidden" name="index" value="${i}" />
        <input name="nombre" value="${p.nombre}" />
        <input name="precio" value="${p.precio}" />
        <button type="submit">Guardar</button>
      </form>
      <hr/>
    `;
  });

  html += `
    <h3>Agregar nuevo servicio</h3>
    <form method="POST" action="/agregar">
      <input name="nombre" placeholder="Nombre servicio" required/>
      <input name="precio" placeholder="Precio" required/>
      <button type="submit">Agregar</button>
    </form>
  `;

  res.send(html);
});

// LOGIN
app.post("/login", (req, res) => {
  if (req.body.password === "1234") {
    req.session.logueado = true;
    res.redirect("/admin");
  } else {
    res.send("Contraseña incorrecta");
  }
});

// EDITAR
app.post("/editar", (req, res) => {
  if (!req.session.logueado) return res.send("No autorizado");

  let precios = JSON.parse(fs.readFileSync("precios.json"));
  precios[req.body.index] = {
    nombre: req.body.nombre,
    precio: req.body.precio
  };

  fs.writeFileSync("precios.json", JSON.stringify(precios, null, 2));
  res.redirect("/admin");
});

// AGREGAR
app.post("/agregar", (req, res) => {
  if (!req.session.logueado) return res.send("No autorizado");

  let precios = JSON.parse(fs.readFileSync("precios.json"));
  precios.push({
    nombre: req.body.nombre,
    precio: req.body.precio
  });

  fs.writeFileSync("precios.json", JSON.stringify(precios, null, 2));
  res.redirect("/admin");
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
})