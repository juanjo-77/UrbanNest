# UrbanNest

Plataforma de rentas cortas. Backend en .NET 9 (Clean Architecture), frontend en React + Vite, microservicio de notificaciones en Node, KYC con IA (Groq Vision), PostgreSQL.

## Requisitos previos

- Docker y Docker Compose
- Una API Key de [Groq](https://console.groq.com) (gratuita) para el KYC
- Credenciales SMTP de Gmail (usuario + [contraseña de aplicación](https://myaccount.google.com/apppasswords))

## Levantar el proyecto

1. Crea un archivo `.env` en la raíz con:

```env
POSTGRES_DB=urbannest
POSTGRES_USER=urbannest_user
POSTGRES_PASSWORD=urbannest_pass_2024

JWT_SECRET=tu_secreto_aqui
GROQ_API_KEY=tu_api_key_de_groq

SMTP_USER=tu_correo@gmail.com
SMTP_PASS=tu_contraseña_de_aplicacion
SMTP_FROM=UrbanNest <tu_correo@gmail.com>
```

2. Levanta todo el entorno:

```bash
docker compose up --build
```

3. Accede a:
   - Frontend: http://localhost:3000
   - API / Swagger: http://localhost:5000/swagger

Las migraciones de base de datos se aplican automáticamente al arrancar la API. No se requiere ningún paso manual adicional.

## Arquitectura

- **UrbanNest.API**: controllers, autenticación JWT, Swagger.
- **UrbanNest.Application**: interfaces y DTOs (capa de contratos).
- **UrbanNest.Domain**: entidades de negocio puras.
- **UrbanNest.Infrastructure**: EF Core + PostgreSQL, repositorios, servicios (KYC, notificaciones, auth).
- **notifications** (Node/Express): microservicio liviano y desacoplado, solo responsable de despachar correos vía Gmail SMTP. Se comunica con la API por HTTP interno dentro de la red de Docker.
- **frontend** (React + Vite + Tailwind): servido en producción por nginx, con fallback a `index.html` para rutas de React Router.

## Decisiones técnicas

- **Prevención de double-booking**: se valida solapamiento de fechas contra reservas activas (`Status <> Cancelled`) antes de confirmar cualquier reserva nueva.
- **Horarios estándar**: toda reserva confirmada fija check-in 2:00 PM y check-out 12:00 PM a nivel de backend.
- **KYC con IA**: la cédula se envía a un modelo de visión de Groq, que extrae nombres, apellidos, documento y fecha de nacimiento. La imagen no se persiste en ningún momento — solo el resultado estructurado.
- **Notificaciones desacopladas**: el envío de correos vive en un microservicio Node independiente (siguiendo el requerimiento de usar Node/Laravel solo como complemento), comunicado por HTTP interno, sin bloquear el flujo principal de la API si falla.
- **Autenticación diferida**: el catálogo es público; solo se exige login al reservar, guardar favoritos o publicar inmuebles.
