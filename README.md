# 🏡 UrbanNest

> Plataforma de alquiler de inmuebles desarrollada como prueba técnica en **ASP.NET Core 9**, enfocada en ofrecer una experiencia segura para huéspedes y propietarios mediante validación de identidad, gestión de reservas, métricas y notificaciones automáticas.

---

# 📋 Descripción del proyecto

UrbanNest es una plataforma de rentas cortas diseñada para conectar huéspedes con propietarios de inmuebles.

El proyecto implementa el MVP solicitado en la prueba técnica, agregando una arquitectura escalable basada en **Clean Architecture**, separación de responsabilidades y despliegue mediante **Docker Compose**.

La aplicación permite:

* Consultar inmuebles sin autenticación.
* Registrar usuarios y propietarios.
* Gestionar reservas evitando doble reserva (double booking).
* Estandarizar horarios de Check-in y Check-out.
* Validar identidad (KYC) mediante Inteligencia Artificial.
* Administrar inmuebles.
* Consultar reservas.
* Generar reportes.
* Enviar notificaciones automáticas.

---

# 🚀 Tecnologías utilizadas

## Backend

* ASP.NET Core 9
* C#
* Entity Framework Core
* PostgreSQL
* JWT Authentication
* Clean Architecture
* REST API

## Frontend

* React
* Vite
* JavaScript
* CSS

## Microservicio

* Node.js
* Servicio independiente de notificaciones por correo

## Infraestructura

* Docker
* Docker Compose

---

# 📁 Arquitectura del proyecto

El proyecto sigue una arquitectura basada en **Clean Architecture**, separando claramente las responsabilidades de cada capa.

```
UrbanNest
│
├── frontend/
│     Aplicación React
│
├── notifications/
│     Microservicio de notificaciones
│
├── src/
│
│   ├── UrbanNest.API
│   │      Controllers
│   │      Program.cs
│   │
│   ├── UrbanNest.Application
│   │      Casos de uso
│   │      DTOs
│   │      Interfaces
│   │
│   ├── UrbanNest.Domain
│   │      Entidades
│   │      Reglas de negocio
│   │
│   └── UrbanNest.Infrastructure
│          Entity Framework
│          Repositorios
│          Persistencia
│
└── docker-compose.yml
```

### ¿Por qué esta arquitectura?

Se eligió Clean Architecture porque:

* desacopla la lógica del negocio de la infraestructura;
* facilita las pruebas;
* permite cambiar la base de datos sin afectar la lógica;
* facilita el mantenimiento;
* permite crecer el proyecto sin generar alto acoplamiento.

---

# ✅ Funcionalidades implementadas

## Usuario

* Navegación sin autenticación.
* Consulta de inmuebles.
* Detalle de propiedades.
* Inicio de sesión.
* Registro.
* Gestión de reservas.
* Consulta del historial de reservas.
* Validación KYC mediante IA.
* Visualización del estado de la validación.

---

## Propietario

* Administración de propiedades.
* Publicación de inmuebles.
* Edición de inmuebles.
* Dashboard.
* Métricas generales.
* Consulta de ingresos.
* Reportes.

---

## Sistema

* API REST.
* Autenticación JWT.
* Validación de identidad.
* Microservicio de notificaciones.
* Base de datos PostgreSQL.
* Contenedores Docker.

---

# 🔒 Reglas de negocio implementadas

Entre las principales reglas implementadas se encuentran:

* Prevención de reservas solapadas (Double Booking).
* Horario fijo de Check-in (2:00 PM).
* Horario fijo de Check-out (12:00 PM).
* Validación KYC antes de completar la primera reserva.
* Acceso mediante JWT.
* Separación entre usuarios y propietarios.
* Comunicación entre servicios mediante HTTP.

---

# 🤖 Validación KYC

El sistema incorpora un proceso de validación de identidad asistido por Inteligencia Artificial.

El flujo consiste en:

1. El usuario carga una fotografía de su documento.
2. La IA procesa la imagen.
3. Se extraen automáticamente:

* nombres
* apellidos
* número de documento
* fecha de nacimiento

4. El sistema devuelve un estado de aprobación o rechazo.

Este proceso evita que un usuario pueda realizar su primera reserva sin haber validado previamente su identidad.

---

# 📬 Sistema de notificaciones

Se implementó un microservicio independiente encargado del envío de notificaciones.

Su objetivo es desacoplar la lógica principal del sistema y facilitar futuras integraciones con:

* correo electrónico;
* notificaciones push;
* SMS;
* otros canales de comunicación.

---

# 🐳 Requisitos previos

Antes de ejecutar el proyecto es necesario tener instalado:

* Docker Desktop
* Docker Compose
* Git

Opcionalmente:

* .NET SDK 9
* Node.js 20+

---

# ⚙️ Variables de entorno

Antes de levantar el proyecto debe existir un archivo **.env** en la raíz con las variables necesarias.

Ejemplo:

```
POSTGRES_DB=urbannest
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

JWT_SECRET=TuClaveSuperSegura

GROQ_API_KEY=TuApiKey

SMTP_USER=correo@gmail.com
SMTP_PASS=password
SMTP_FROM=correo@gmail.com
```

---

# ▶️ Ejecución con Docker

Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
```

Entrar al proyecto

```bash
cd UrbanNest
```

Construir los contenedores

```bash
docker compose build
```

Levantar todos los servicios

```bash
docker compose up -d
```

Para visualizar los logs

```bash
docker compose logs -f
```

Para detener el proyecto

```bash
docker compose down
```

---

# 🌐 Servicios disponibles

| Servicio       | URL                   |
| -------------- | --------------------- |
| Frontend       | http://localhost:3000 |
| API ASP.NET    | http://localhost:5000 |
| PostgreSQL     | localhost:5432        |
| Notificaciones | http://localhost:3001 |

---

# 🛠 Decisiones técnicas

Durante el desarrollo se tomaron las siguientes decisiones:

### Clean Architecture

Permite desacoplar la lógica del negocio de la infraestructura.

### Entity Framework Core

Facilita la persistencia y el acceso a PostgreSQL mediante ORM.

### JWT

Se implementó autenticación basada en tokens para proteger los recursos privados.

### Docker Compose

Permite ejecutar toda la plataforma con un único comando, simplificando el despliegue y garantizando un entorno consistente.

### Microservicio de notificaciones

Las notificaciones fueron aisladas del backend principal para mejorar la escalabilidad y permitir futuras integraciones con distintos canales de comunicación.

### React + Vite

Se eligió por su rapidez de desarrollo, modularidad y facilidad para consumir APIs REST.

---

# 📈 Posibles mejoras futuras

* Integración con pasarelas de pago.
* Favoritos persistentes (Wishlist).
* Exportación de reportes en Excel.
* Panel analítico con gráficos.
* Notificaciones Push.
* Integración con servicios cloud para almacenamiento de imágenes.
* Sistema de auditoría.
* Pruebas unitarias e integración.
* Pipeline CI/CD.

---

# 👨‍💻 Autor

Desarrollado como prueba técnica para ASP.NET Core.

**Juan José Peña Muñoz**
