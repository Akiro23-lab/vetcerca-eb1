# VetCerca · Reserva de citas veterinarias

Examen de práctica **EB1 – HCI for UX Design (1ASI0784)**. Caso inventado: VetCerca, una red de 6 clínicas veterinarias en Lima.

**Demo:** https://akiro23-lab.github.io/vetcerca-eb1/

## Problem Statement
Lucía, una profesional joven con poco tiempo y dos mascotas, necesita reservar y dar seguimiento a la atención veterinaria de forma rápida y confiable desde su celular, porque hoy depende de llamadas y mensajes de WhatsApp que tardan en responder, no le muestran los horarios disponibles y la obligan a recordar por su cuenta las citas y vacunas.

## Flujo principal implementado
1. **Inicio**: buscador de servicio y sede, servicios, sedes cercanas.
2. **Reservar · Paso 1**: servicio y sede (con filtro por distrito).
3. **Reservar · Paso 2**: día y hora (los horarios ocupados se muestran deshabilitados).
4. **Reservar · Paso 3**: mascota, motivo y recordatorios.
5. **Cita confirmada**: código de cita y resumen (se guarda en `localStorage`).
6. **Mis mascotas**: perfil y carnet de vacunas con estados (al día, por vencer, vencida).

## Arquitectura de Información
- **Web:** navegación global en la barra superior (Inicio, Clínicas, Servicios, Mis mascotas, Mis citas) + botón “Reservar cita”; navegación local con indicador de pasos 1-2-3.
- **Móvil (≤ 900 px):** barra inferior (Inicio, Citas, Reservar, Mascotas, Perfil) con botón central; flujo de reserva en pantallas con barra de progreso y barra de acción fija.

## Tecnologías
- HTML5 semántico (`header`, `nav`, `main`, `section`, `aside`, `footer`), roles ARIA en opciones y pasos.
- CSS3 con variables (tokens del prototipo de Figma), Grid, Flexbox y media queries (1180 px y 900 px).
- JavaScript sin librerías: enrutador por hash, estado de la reserva y `localStorage`.

## Estructura
```
index.html   → estructura y navegación
styles.css   → tokens de diseño y diseño responsive
app.js       → datos, vistas y lógica del flujo de reserva
```
