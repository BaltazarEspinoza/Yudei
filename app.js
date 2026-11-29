(function () {
    "use strict";

    const STORAGE_KEY = "yudei-demo-v1";
    const ROLE_CATALOG = ["Jefe de proyecto", "Analista", "Diseñador/a", "Implementador/a", "Tester"];
    const TASK_STATES = ["Pendiente", "En progreso", "Completada"];
    const page = document.body.dataset.page;
    const modal = document.getElementById("app-modal");
    const modalContent = document.getElementById("modal-content");
    const toast = document.getElementById("toast");
    let toastTimer;
    let dashboardView = "projects";
    let workspaceTab = "overview";
    let modalProjectId = null;

    function demoData() {
        return {
            users: [
                { id: "u-baltazar", name: "Baltazar Espinoza", email: "baltazar@ejemplo.cl" },
                { id: "u-paul", name: "Paul Coussy", email: "paul@ejemplo.cl" }
            ],
            roles: ROLE_CATALOG.slice(),
            projects: [{
                id: "p-yudei",
                name: "Yudei",
                description: "Plataforma sencilla para organizar proyectos, requisitos y tareas del equipo.",
                startDate: "2026-10-01",
                endDate: "2027-02-28",
                status: "En desarrollo",
                members: [
                    { userId: "u-baltazar", role: "Jefe de proyecto" },
                    { userId: "u-paul", role: "Analista" }
                ],
                milestones: [{
                    id: "m-primer-prototipo",
                    name: "Prototipo funcional",
                    description: "Gestión básica de proyectos y elementos de trabajo.",
                    startDate: "2026-11-01",
                    endDate: "2027-01-31"
                }],
                userRequirements: [{
                    id: "ru-necesidad-equipo",
                    code: "RU-001",
                    description: "Como integrante, necesito ver las tareas y sus responsables para coordinar el trabajo.",
                    priority: "Alta"
                }],
                softwareRequirements: [{
                    id: "rs-tablero-tareas",
                    code: "RS-001",
                    description: "El sistema mostrará las tareas agrupadas por estado.",
                    type: "Funcional",
                    priority: "Alta",
                    userRequirementId: "ru-necesidad-equipo"
                }],
                tasks: [{
                    id: "t-tablero",
                    title: "Diseñar el tablero de tareas",
                    description: "Mostrar tareas pendientes, en progreso y completadas.",
                    milestoneId: "m-primer-prototipo",
                    dueDate: "2027-01-15",
                    userId: "u-paul",
                    softwareRequirementId: "rs-tablero-tareas",
                    state: "En progreso"
                }]
            }]
        };
    }

    function loadData() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (saved && Array.isArray(saved.users) && Array.isArray(saved.roles) && Array.isArray(saved.projects)) return saved;
        } catch (error) {
            // Si el almacenamiento no se puede leer, se inicia con los datos de demostración.
        }
        return demoData();
    }

    const data = loadData();

    function id(prefix) {
        const randomPart = window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        return `${prefix}-${randomPart}`;
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, character => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[character]);
    }

    function formatDate(value) {
        if (!value) return "Sin fecha";
        const date = new Date(`${value}T12:00:00`);
        return Number.isNaN(date.getTime()) ? "Sin fecha" : new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "short", year: "numeric" }).format(date);
    }

    function dateInRange(date, start, end) {
        return Boolean(date && start && end && date >= start && date <= end);
    }

    function setError(form, message) {
        const target = form.querySelector(".form-error");
        if (target) target.textContent = message;
        else showToast(message);
    }

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
    }

    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (error) {
            showToast("No se pudieron guardar los cambios en este navegador.");
        }
        render();
    }

    function projectById(projectId) {
        return data.projects.find(project => project.id === projectId);
    }

    function userById(userId) {
        return data.users.find(user => user.id === userId);
    }

    function memberName(project, userId) {
        const user = userById(userId);
        return user ? user.name : "Integrante eliminado";
    }

    function initials(name) {
        return String(name || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
    }

    function nextCode(prefix, items) {
        const largest = items.reduce((max, item) => {
            const match = String(item.code || "").match(new RegExp(`^${prefix}-(\\d+)$`));
            return match ? Math.max(max, Number(match[1])) : max;
        }, 0);
        return `${prefix}-${String(largest + 1).padStart(3, "0")}`;
    }

    function openModal(title, body) {
        modalProjectId = null;
        modalContent.innerHTML = `<div class="modal-heading"><div><p class="eyebrow">YUDEI</p><h2>${escapeHtml(title)}</h2></div><button class="icon-button" type="button" aria-label="Cerrar" data-action="close-modal">×</button></div>${body}`;
        if (!modal.open) modal.showModal();
    }

    function closeModal() {
        if (modal.open) modal.close();
    }

    function formFooter(label) {
        return `<p class="form-error" role="alert"></p><div class="modal-actions"><button class="button button-quiet" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="submit">${escapeHtml(label)}</button></div>`;
    }

    function renderDashboard() {
        const isUsers = dashboardView === "users";
        document.getElementById("projects-view").hidden = isUsers;
        document.getElementById("users-view").hidden = !isUsers;
        document.getElementById("dashboard-title").textContent = isUsers ? "Usuarios y roles" : "Mis proyectos";
        document.getElementById("dashboard-subtitle").textContent = isUsers
            ? "Personas y perfiles listos para entrar en acción."
            : "Lo que está en marcha, a simple vista.";
        document.getElementById("new-project").hidden = isUsers;
        document.querySelectorAll("[data-view]").forEach(button => button.classList.toggle("active", button.dataset.view === dashboardView));

        const openTasks = data.projects.reduce((count, project) => count + project.tasks.filter(task => task.state !== "Completada").length, 0);
        document.getElementById("stat-projects").textContent = data.projects.length;
        document.getElementById("stat-tasks").textContent = openTasks;
        document.getElementById("stat-users").textContent = data.users.length;

        const projectList = document.getElementById("projects-list");
        projectList.innerHTML = data.projects.length ? data.projects.map((project, index) => `
            <article class="project-card project-tone-${index % 4}">
                <div class="project-cover"><span class="cover-orbit cover-orbit-one"></span><span class="cover-orbit cover-orbit-two"></span><span class="project-letter">${escapeHtml(initials(project.name).slice(0, 1))}</span><span class="cover-caption">PROYECTO&nbsp; / &nbsp;${String(index + 1).padStart(2, "0")}</span></div>
                <div class="project-card-content">
                    <div class="project-card-top"><span class="status-pill ${project.status === "Completado" ? "status-done" : project.status === "En desarrollo" ? "status-progress" : "status-planned"}">${escapeHtml(project.status)}</span><div class="button-group"><button class="button button-quiet button-small" type="button" data-action="edit-project" data-id="${escapeHtml(project.id)}">Editar</button><button class="button button-quiet button-small" type="button" data-action="open-team" data-id="${escapeHtml(project.id)}">Equipo</button><button class="button button-danger-quiet button-small" type="button" data-action="delete-project" data-id="${escapeHtml(project.id)}">Eliminar</button></div></div>
                    <h3>${escapeHtml(project.name)}</h3><p class="project-description">${escapeHtml(project.description || "Sin descripción.")}</p>
                    <div class="project-mini-stats"><span><strong>${project.milestones.length}</strong> hitos</span><span><strong>${project.tasks.filter(task => task.state !== "Completada").length}</strong> pendientes</span><span><strong>${project.userRequirements.length + project.softwareRequirements.length}</strong> requisitos</span></div>
                    <div class="project-dates"><span>INICIO</span><strong>${escapeHtml(formatDate(project.startDate))}</strong><span>ENTREGA</span><strong>${escapeHtml(formatDate(project.endDate))}</strong></div>
                    <div class="project-card-footer"><div class="project-team"><div class="avatar-stack" aria-label="Integrantes del proyecto">${project.members.slice(0, 3).map((member, memberIndex) => `<span class="stack-avatar avatar-tone-${memberIndex % 3}" title="${escapeHtml(memberName(project, member.userId))}">${escapeHtml(initials(memberName(project, member.userId)))}</span>`).join("")}${project.members.length > 3 ? `<span class="stack-avatar avatar-more">+${project.members.length - 3}</span>` : ""}</div><span>${project.members.length} ${project.members.length === 1 ? "persona" : "personas"}</span></div></div>
                    <a class="button project-open" href="documentos.html?proyectoId=${encodeURIComponent(project.id)}">Abrir proyecto <span aria-hidden="true">↗</span></a>
                </div>
            </article>`).join("") : `<div class="empty-state"><span class="empty-icon">＋</span><h3>Aún no hay proyectos</h3><p>Crea el primero para empezar a organizar el trabajo.</p><button class="button button-primary" type="button" data-action="new-project">Crear proyecto</button></div>`;

        if (isUsers) {
            renderUsers();
            renderRoles();
        }
    }

    function renderUsers() {
        const list = document.getElementById("users-list");
        list.innerHTML = data.users.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Nombre</th><th>Correo</th><th>Proyectos</th><th></th></tr></thead><tbody>${data.users.map(user => {
            const projectCount = data.projects.filter(project => project.members.some(member => member.userId === user.id)).length;
            return `<tr><td><strong>${escapeHtml(user.name)}</strong></td><td>${escapeHtml(user.email)}</td><td>${projectCount}</td><td class="table-actions"><button class="button button-quiet button-small" type="button" data-action="edit-user" data-id="${escapeHtml(user.id)}">Editar</button><button class="button button-danger-quiet button-small" type="button" data-action="delete-user" data-id="${escapeHtml(user.id)}">Eliminar</button></td></tr>`;
        }).join("")}</tbody></table></div>` : `<div class="empty-inline">No hay usuarios registrados.</div>`;
    }

    function renderRoles() {
        const list = document.getElementById("roles-list");
        list.innerHTML = data.roles.length ? data.roles.map(role => {
            const inUse = data.projects.some(project => project.members.some(member => member.role === role));
            const protectedRole = role === "Jefe de proyecto";
            return `<div class="role-row"><span class="role-dot"></span><span>${escapeHtml(role)}</span>${inUse ? `<small>En uso</small>` : ""}<button class="icon-button icon-button-small" type="button" aria-label="Eliminar ${escapeHtml(role)}" title="Eliminar rol" data-action="delete-role" data-role="${escapeHtml(role)}" ${protectedRole ? "disabled" : ""}>×</button></div>`;
        }).join("") : `<div class="empty-inline">Agrega un rol para usarlo en los equipos.</div>`;
    }

    function workspaceProject() {
        const params = new URLSearchParams(window.location.search);
        return projectById(params.get("proyectoId") || params.get("projectId"));
    }

    function renderWorkspace() {
        const project = workspaceProject();
        const missing = document.getElementById("workspace-missing");
        document.getElementById("workspace-content").hidden = !project;
        missing.hidden = Boolean(project);
        if (!project) return;

        document.title = `Yudei | ${project.name}`;
        document.getElementById("workspace-title").textContent = project.name;
        document.getElementById("workspace-description").textContent = project.description || "Sin descripción.";
        document.getElementById("workspace-status").textContent = project.status.toUpperCase();
        document.getElementById("workspace-dates").innerHTML = `<span>Del <strong>${escapeHtml(formatDate(project.startDate))}</strong></span><span>al <strong>${escapeHtml(formatDate(project.endDate))}</strong></span>`;

        renderOverview(project);
        renderMilestones(project);
        renderRequirements(project);
        renderTasks(project);
        document.querySelectorAll("[data-tab]").forEach(button => button.classList.toggle("active", button.dataset.tab === workspaceTab));
        document.querySelectorAll("[data-workspace-panel]").forEach(panel => { panel.hidden = panel.dataset.workspacePanel !== workspaceTab; });
    }

    function renderOverview(project) {
        const taskCount = project.tasks.length;
        const completeCount = project.tasks.filter(task => task.state === "Completada").length;
        const nextMilestone = project.milestones.slice().sort((a, b) => a.endDate.localeCompare(b.endDate))[0];
        const activeTasks = project.tasks.filter(task => task.state !== "Completada").slice(0, 3);
        document.getElementById("workspace-overview").innerHTML = `
            <div class="stat-grid workspace-stats"><article class="stat-card"><span class="stat-icon">♙</span><div><span class="stat-label">Integrantes</span><strong>${project.members.length}</strong></div></article><article class="stat-card"><span class="stat-icon accent-teal">◷</span><div><span class="stat-label">Hitos</span><strong>${project.milestones.length}</strong></div></article><article class="stat-card"><span class="stat-icon accent-purple">✓</span><div><span class="stat-label">Tareas completadas</span><strong>${completeCount} / ${taskCount}</strong></div></article></div>
            <div class="overview-grid"><article class="panel"><div class="panel-heading"><div><h3>Equipo</h3><p>Personas y roles asignados a este proyecto.</p></div><button class="button button-secondary button-small" type="button" data-action="open-team">Gestionar</button></div>${project.members.length ? `<div class="compact-list">${project.members.map(member => `<div class="compact-row"><span class="avatar">${escapeHtml(memberName(project, member.userId).slice(0, 1).toUpperCase())}</span><span><strong>${escapeHtml(memberName(project, member.userId))}</strong><small>${escapeHtml(member.role)}</small></span></div>`).join("")}</div>` : `<div class="empty-inline">Aún no hay integrantes.</div>`}</article>
            <article class="panel"><div class="panel-heading"><div><h3>Próximo hito</h3><p>La siguiente fecha del proyecto.</p></div><button class="button button-secondary button-small" type="button" data-tab-link="milestones">Ver hitos</button></div>${nextMilestone ? `<div class="feature-item"><span class="feature-icon">◷</span><div><strong>${escapeHtml(nextMilestone.name)}</strong><p>${escapeHtml(formatDate(nextMilestone.endDate))}${nextMilestone.description ? ` · ${escapeHtml(nextMilestone.description)}` : ""}</p></div></div>` : `<div class="empty-inline">Crea un hito para ordenar las entregas.</div>`}</article>
            <article class="panel overview-wide"><div class="panel-heading"><div><h3>Trabajo en curso</h3><p>${project.userRequirements.length} requisitos de usuario · ${project.softwareRequirements.length} requisitos de software</p></div><button class="button button-secondary button-small" type="button" data-tab-link="requirements">Ver requisitos</button></div>${activeTasks.length ? `<div class="compact-list">${activeTasks.map(task => `<div class="compact-row task-summary"><span class="task-state-dot ${task.state === "En progreso" ? "dot-progress" : ""}"></span><span><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(memberName(project, task.userId))} · vence ${escapeHtml(formatDate(task.dueDate))}</small></span><span class="status-pill ${task.state === "En progreso" ? "status-progress" : "status-planned"}">${escapeHtml(task.state)}</span></div>`).join("")}</div>` : `<div class="empty-inline">No hay tareas pendientes.</div>`}</article></div>`;
    }

    function renderMilestones(project) {
        const list = document.getElementById("milestones-list");
        list.innerHTML = project.milestones.length ? project.milestones.slice().sort((a, b) => a.startDate.localeCompare(b.startDate)).map(milestone => {
            const taskCount = project.tasks.filter(task => task.milestoneId === milestone.id).length;
            return `<article class="entity-card"><span class="entity-icon milestone-icon">◷</span><div class="entity-main"><div class="entity-title-row"><h3>${escapeHtml(milestone.name)}</h3><span class="status-pill">${taskCount} ${taskCount === 1 ? "tarea" : "tareas"}</span></div><p>${escapeHtml(milestone.description || "Sin descripción.")}</p><small>Desde ${escapeHtml(formatDate(milestone.startDate))} hasta ${escapeHtml(formatDate(milestone.endDate))}</small></div><div class="entity-actions"><button class="button button-quiet button-small" type="button" data-action="edit-milestone" data-id="${escapeHtml(milestone.id)}">Editar</button><button class="button button-danger-quiet button-small" type="button" data-action="delete-milestone" data-id="${escapeHtml(milestone.id)}">Eliminar</button></div></article>`;
        }).join("") : `<div class="empty-state"><span class="empty-icon">◷</span><h3>Sin hitos todavía</h3><p>Agrega una entrega con fechas dentro del calendario del proyecto.</p><button class="button button-primary" type="button" data-action="new-milestone">Crear hito</button></div>`;
    }

    function renderRequirements(project) {
        const userList = document.getElementById("user-requirements-list");
        const softwareList = document.getElementById("software-requirements-list");
        userList.innerHTML = project.userRequirements.length ? project.userRequirements.map(requirement => `
            <article class="requirement-card"><div class="requirement-meta"><span class="code-label">${escapeHtml(requirement.code)}</span><span class="priority priority-${escapeHtml(requirement.priority.toLowerCase())}">${escapeHtml(requirement.priority)}</span></div><p>${escapeHtml(requirement.description)}</p><div class="entity-actions"><button class="button button-quiet button-small" type="button" data-action="edit-user-requirement" data-id="${escapeHtml(requirement.id)}">Editar</button><button class="button button-danger-quiet button-small" type="button" data-action="delete-user-requirement" data-id="${escapeHtml(requirement.id)}">Eliminar</button></div></article>`).join("") : `<div class="empty-inline">No hay requisitos de usuario.</div>`;
        softwareList.innerHTML = project.softwareRequirements.length ? project.softwareRequirements.map(requirement => {
            const origin = project.userRequirements.find(item => item.id === requirement.userRequirementId);
            return `<article class="requirement-card"><div class="requirement-meta"><span class="code-label">${escapeHtml(requirement.code)}</span><span class="type-label">${escapeHtml(requirement.type)}</span><span class="priority priority-${escapeHtml(requirement.priority.toLowerCase())}">${escapeHtml(requirement.priority)}</span></div><p>${escapeHtml(requirement.description)}</p>${origin ? `<small>Vinculado a ${escapeHtml(origin.code)}</small>` : ""}<div class="entity-actions"><button class="button button-quiet button-small" type="button" data-action="edit-software-requirement" data-id="${escapeHtml(requirement.id)}">Editar</button><button class="button button-danger-quiet button-small" type="button" data-action="delete-software-requirement" data-id="${escapeHtml(requirement.id)}">Eliminar</button></div></article>`;
        }).join("") : `<div class="empty-inline">No hay requisitos de software.</div>`;
    }

    function renderTasks(project) {
        const board = document.getElementById("tasks-board");
        board.innerHTML = TASK_STATES.map(state => {
            const tasks = project.tasks.filter(task => task.state === state);
            const stateClass = state === "En progreso" ? "progress" : state === "Completada" ? "done" : "pending";
            return `<section class="task-column"><div class="task-column-heading"><h3><span class="task-state-dot dot-${stateClass}"></span>${escapeHtml(state)}</h3><span>${tasks.length}</span></div>${tasks.length ? tasks.map(task => {
                const milestone = project.milestones.find(item => item.id === task.milestoneId);
                const softwareReq = project.softwareRequirements.find(item => item.id === task.softwareRequirementId);
                const overdue = state !== "Completada" && task.dueDate < new Date().toISOString().slice(0, 10);
                return `<article class="task-card"><div class="task-card-top"><span class="code-label">${softwareReq ? escapeHtml(softwareReq.code) : "TAREA"}</span><button class="icon-button icon-button-small" type="button" aria-label="Editar tarea" data-action="edit-task" data-id="${escapeHtml(task.id)}">···</button></div><h4>${escapeHtml(task.title)}</h4><p>${escapeHtml(task.description || "Sin descripción.")}</p><div class="task-details"><span>♙ ${escapeHtml(memberName(project, task.userId))}</span><span class="${overdue ? "overdue" : ""}">◷ ${escapeHtml(formatDate(task.dueDate))}</span></div>${milestone ? `<small class="task-milestone">Hito: ${escapeHtml(milestone.name)}</small>` : ""}<label class="task-state-label">Estado<select data-action="task-state" data-id="${escapeHtml(task.id)}" aria-label="Estado de ${escapeHtml(task.title)}">${TASK_STATES.map(option => `<option value="${escapeHtml(option)}" ${option === state ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select></label><button class="button button-danger-quiet button-small task-delete" type="button" data-action="delete-task" data-id="${escapeHtml(task.id)}">Eliminar tarea</button></article>`;
            }).join("") : `<div class="column-empty">Sin tareas</div>`}</section>`;
        }).join("");
    }

    function showProjectForm(project) {
        const editing = Boolean(project);
        const users = data.users.map(user => `<option value="${escapeHtml(user.id)}">${escapeHtml(user.name)} (${escapeHtml(user.email)})</option>`).join("");
        if (!editing && !data.users.length) {
            showToast("Agrega primero un usuario para asignarlo como jefe de proyecto.");
            dashboardView = "users";
            renderDashboard();
            return;
        }
        openModal(editing ? "Editar proyecto" : "Nuevo proyecto", `
            <form data-form="project" data-project-id="${editing ? escapeHtml(project.id) : ""}" class="modal-form">
                <label>Nombre del proyecto<input name="name" maxlength="80" required value="${editing ? escapeHtml(project.name) : ""}" placeholder="Ej. Plataforma de reservas"></label>
                <label>Descripción<textarea name="description" maxlength="240" rows="3" placeholder="¿Qué se organizará en este proyecto?">${editing ? escapeHtml(project.description) : ""}</textarea></label>
                <div class="form-grid"><label>Fecha de inicio<input name="startDate" type="date" required value="${editing ? escapeHtml(project.startDate) : ""}"></label><label>Fecha de término<input name="endDate" type="date" required value="${editing ? escapeHtml(project.endDate) : ""}"></label></div>
                <label>Estado<select name="status"><option ${editing && project.status === "En planificación" ? "selected" : ""}>En planificación</option><option ${editing && project.status === "En desarrollo" ? "selected" : ""}>En desarrollo</option><option ${editing && project.status === "Completado" ? "selected" : ""}>Completado</option></select></label>
                ${editing ? "" : `<label>Jefe de proyecto<select name="ownerId" required>${users}</select></label>`}
                ${formFooter(editing ? "Guardar cambios" : "Crear proyecto")}
            </form>`);
    }

    function showUserForm(user) {
        const editing = Boolean(user);
        openModal(editing ? "Editar usuario" : "Agregar usuario", `<form data-form="user" data-user-id="${editing ? escapeHtml(user.id) : ""}" class="modal-form"><label>Nombre completo<input name="name" maxlength="80" required value="${editing ? escapeHtml(user.name) : ""}" placeholder="Nombre y apellido"></label><label>Correo electrónico<input name="email" type="email" maxlength="120" required value="${editing ? escapeHtml(user.email) : ""}" placeholder="nombre@ejemplo.cl"></label>${formFooter(editing ? "Guardar cambios" : "Agregar usuario")}</form>`);
    }

    function showTeam(project) {
        const availableUsers = data.users.filter(user => !project.members.some(member => member.userId === user.id));
        const roleOptions = data.roles.map(role => `<option value="${escapeHtml(role)}">${escapeHtml(role)}</option>`).join("");
        const memberRows = project.members.map(member => `
            <form class="member-row" data-form="member-role" data-user-id="${escapeHtml(member.userId)}">
                <span class="avatar">${escapeHtml(memberName(project, member.userId).slice(0, 1).toUpperCase())}</span><span class="member-person"><strong>${escapeHtml(memberName(project, member.userId))}</strong><small>${escapeHtml(userById(member.userId)?.email || "")}</small></span>
                <select name="role" aria-label="Rol de ${escapeHtml(memberName(project, member.userId))}">${roleOptions || `<option>${escapeHtml(member.role)}</option>`}</select>
                <button class="button button-secondary button-small" type="submit">Guardar</button><button class="icon-button icon-button-small" type="button" aria-label="Quitar integrante" data-action="remove-member" data-user-id="${escapeHtml(member.userId)}">×</button>
            </form>`).join("");
        openModal(`Equipo · ${project.name}`, `<div class="team-modal-body"><p class="modal-description">Asigna personas y roles dentro de este proyecto.</p><div class="member-list">${memberRows || `<div class="empty-inline">Todavía no hay integrantes.</div>`}</div><form data-form="member" class="add-member-form"><h3>Agregar integrante</h3><div class="form-grid"><label>Usuario<select name="userId" ${availableUsers.length ? "required" : "disabled"}>${availableUsers.map(user => `<option value="${escapeHtml(user.id)}">${escapeHtml(user.name)}</option>`).join("")}</select></label><label>Rol<select name="role" ${data.roles.length ? "" : "disabled"}>${roleOptions}</select></label></div><p class="form-error" role="alert"></p><button class="button button-primary" type="submit" ${availableUsers.length && data.roles.length ? "" : "disabled"}>Agregar al equipo</button>${availableUsers.length ? "" : `<small class="field-note">Todos los usuarios disponibles ya están en el equipo.</small>`}</form></div>`);
        modalProjectId = project.id;
        modalContent.querySelectorAll('[data-form="member-role"]').forEach(form => {
            const member = project.members.find(item => item.userId === form.dataset.userId);
            if (member) form.querySelector("select").value = member.role;
        });
    }

    function showMilestoneForm(project, milestone) {
        const editing = Boolean(milestone);
        openModal(editing ? "Editar hito" : "Nuevo hito", `<form data-form="milestone" data-id="${editing ? escapeHtml(milestone.id) : ""}" class="modal-form"><label>Nombre del hito<input name="name" maxlength="80" required value="${editing ? escapeHtml(milestone.name) : ""}" placeholder="Ej. Entrega del prototipo"></label><label>Descripción<textarea name="description" maxlength="240" rows="3" placeholder="Detalle de la entrega">${editing ? escapeHtml(milestone.description) : ""}</textarea></label><div class="form-grid"><label>Fecha de inicio<input name="startDate" type="date" required value="${editing ? escapeHtml(milestone.startDate) : ""}"></label><label>Fecha de término<input name="endDate" type="date" required value="${editing ? escapeHtml(milestone.endDate) : ""}"></label></div><small class="field-note">El hito debe estar dentro de las fechas del proyecto (${escapeHtml(formatDate(project.startDate))} – ${escapeHtml(formatDate(project.endDate))}).</small>${formFooter(editing ? "Guardar cambios" : "Crear hito")}</form>`);
    }

    function showUserRequirementForm(project, requirement) {
        const editing = Boolean(requirement);
        openModal(editing ? "Editar requisito de usuario" : "Nuevo requisito de usuario", `<form data-form="user-requirement" data-id="${editing ? escapeHtml(requirement.id) : ""}" class="modal-form"><label>Descripción del requisito<textarea name="description" maxlength="300" rows="4" required placeholder="Como [persona], quiero [necesidad] para [beneficio].">${editing ? escapeHtml(requirement.description) : ""}</textarea></label><label>Prioridad<select name="priority"><option ${editing && requirement.priority === "Alta" ? "selected" : ""}>Alta</option><option ${editing && requirement.priority === "Media" ? "selected" : ""}>Media</option><option ${editing && requirement.priority === "Baja" ? "selected" : ""}>Baja</option></select></label>${formFooter(editing ? "Guardar cambios" : "Crear requisito")}</form>`);
    }

    function showSoftwareRequirementForm(project, requirement) {
        const editing = Boolean(requirement);
        const origins = project.userRequirements.map(item => `<option value="${escapeHtml(item.id)}" ${editing && requirement.userRequirementId === item.id ? "selected" : ""}>${escapeHtml(item.code)} · ${escapeHtml(item.description.slice(0, 70))}</option>`).join("");
        openModal(editing ? "Editar requisito de software" : "Nuevo requisito de software", `<form data-form="software-requirement" data-id="${editing ? escapeHtml(requirement.id) : ""}" class="modal-form"><label>Descripción técnica<textarea name="description" maxlength="300" rows="4" required placeholder="Describe el comportamiento o la restricción del sistema.">${editing ? escapeHtml(requirement.description) : ""}</textarea></label><div class="form-grid"><label>Tipo<select name="type"><option ${editing && requirement.type === "No funcional" ? "" : "selected"}>Funcional</option><option ${editing && requirement.type === "No funcional" ? "selected" : ""}>No funcional</option></select></label><label>Prioridad<select name="priority"><option ${editing && requirement.priority === "Alta" ? "selected" : ""}>Alta</option><option ${editing && requirement.priority === "Media" ? "selected" : ""}>Media</option><option ${editing && requirement.priority === "Baja" ? "selected" : ""}>Baja</option></select></label></div><label>Requisito de usuario relacionado <span class="optional">(opcional)</span><select name="userRequirementId"><option value="">Sin vínculo</option>${origins}</select></label>${formFooter(editing ? "Guardar cambios" : "Crear requisito")}</form>`);
    }

    function showTaskForm(project, task) {
        const editing = Boolean(task);
        if (!project.milestones.length) return showToast("Crea primero un hito para poder asignar una tarea.");
        if (!project.members.length) return showToast("Agrega primero un integrante al equipo.");
        const milestones = project.milestones.map(item => `<option value="${escapeHtml(item.id)}" ${editing && task.milestoneId === item.id ? "selected" : ""}>${escapeHtml(item.name)} · hasta ${escapeHtml(formatDate(item.endDate))}</option>`).join("");
        const members = project.members.map(member => `<option value="${escapeHtml(member.userId)}" ${editing && task.userId === member.userId ? "selected" : ""}>${escapeHtml(memberName(project, member.userId))}</option>`).join("");
        const requirements = project.softwareRequirements.map(item => `<option value="${escapeHtml(item.id)}" ${editing && task.softwareRequirementId === item.id ? "selected" : ""}>${escapeHtml(item.code)} · ${escapeHtml(item.description.slice(0, 65))}</option>`).join("");
        openModal(editing ? "Editar tarea" : "Nueva tarea", `<form data-form="task" data-id="${editing ? escapeHtml(task.id) : ""}" class="modal-form"><label>Título<input name="title" maxlength="100" required value="${editing ? escapeHtml(task.title) : ""}" placeholder="Ej. Revisar requisitos"></label><label>Descripción<textarea name="description" maxlength="240" rows="3" placeholder="Detalle del trabajo">${editing ? escapeHtml(task.description) : ""}</textarea></label><label>Hito asociado<select name="milestoneId" required>${milestones}</select></label><div class="form-grid"><label>Fecha límite<input name="dueDate" type="date" required value="${editing ? escapeHtml(task.dueDate) : ""}"></label><label>Responsable<select name="userId" required>${members}</select></label></div><label>Requisito de software <span class="optional">(opcional)</span><select name="softwareRequirementId"><option value="">Sin vínculo</option>${requirements}</select></label>${editing ? `<label>Estado<select name="state">${TASK_STATES.map(state => `<option ${task.state === state ? "selected" : ""}>${escapeHtml(state)}</option>`).join("")}</select></label>` : ""}<small class="field-note">La fecha límite debe estar dentro del hito y el responsable debe pertenecer al equipo.</small>${formFooter(editing ? "Guardar cambios" : "Crear tarea")}</form>`);
    }

    function handleProjectForm(form) {
        const projectId = form.dataset.projectId;
        const existing = projectId ? projectById(projectId) : null;
        const fields = new FormData(form);
        const name = String(fields.get("name") || "").trim();
        const description = String(fields.get("description") || "").trim();
        const startDate = String(fields.get("startDate") || "");
        const endDate = String(fields.get("endDate") || "");
        if (!name) return setError(form, "Escribe el nombre del proyecto.");
        if (startDate > endDate) return setError(form, "La fecha de término debe ser igual o posterior al inicio.");
        if (data.projects.some(project => project.id !== projectId && project.name.toLowerCase() === name.toLowerCase())) return setError(form, "Ya existe un proyecto con ese nombre.");
        if (existing && existing.milestones.some(item => !dateInRange(item.startDate, startDate, endDate) || !dateInRange(item.endDate, startDate, endDate))) return setError(form, "El nuevo rango debe contener las fechas de los hitos existentes.");
        if (existing) {
            Object.assign(existing, { name, description, startDate, endDate, status: fields.get("status") });
        } else {
            const ownerId = String(fields.get("ownerId") || "");
            if (!userById(ownerId)) return setError(form, "Selecciona un jefe de proyecto disponible.");
            data.projects.unshift({ id: id("project"), name, description, startDate, endDate, status: fields.get("status"), members: [{ userId: ownerId, role: "Jefe de proyecto" }], milestones: [], userRequirements: [], softwareRequirements: [], tasks: [] });
        }
        closeModal();
        save();
        showToast(projectId ? "Proyecto actualizado." : "Proyecto creado.");
    }

    function handleUserForm(form) {
        const userId = form.dataset.userId;
        const fields = new FormData(form);
        const name = String(fields.get("name") || "").trim();
        const email = String(fields.get("email") || "").trim().toLowerCase();
        if (!name || !email) return setError(form, "Completa el nombre y el correo del usuario.");
        if (data.users.some(user => user.id !== userId && user.email.toLowerCase() === email)) return setError(form, "Ya existe un usuario con ese correo.");
        const user = userId ? userById(userId) : null;
        if (user) Object.assign(user, { name, email });
        else data.users.push({ id: id("user"), name, email });
        closeModal();
        save();
        showToast(user ? "Usuario actualizado." : "Usuario agregado.");
    }

    function handleMemberForm(form, project) {
        const fields = new FormData(form);
        const userId = String(fields.get("userId") || "");
        const role = String(fields.get("role") || "");
        if (!userById(userId) || !data.roles.includes(role)) return setError(form, "Selecciona un usuario y un rol disponibles.");
        if (project.members.some(member => member.userId === userId)) return setError(form, "Esta persona ya pertenece al equipo.");
        project.members.push({ userId, role });
        closeModal();
        save();
        showToast("Integrante agregado al proyecto.");
    }

    function handleMemberRoleForm(form, project) {
        const member = project.members.find(item => item.userId === form.dataset.userId);
        const role = String(new FormData(form).get("role") || "");
        if (!member || !data.roles.includes(role)) return setError(form, "Selecciona un rol disponible.");
        if (member.role === "Jefe de proyecto" && role !== "Jefe de proyecto" && !project.members.some(item => item.userId !== member.userId && item.role === "Jefe de proyecto")) return setError(form, "El proyecto debe conservar al menos un jefe de proyecto.");
        member.role = role;
        save();
        showToast("Rol del integrante actualizado.");
        showTeam(project);
    }

    function handleMilestoneForm(form, project) {
        const milestoneId = form.dataset.id;
        const milestone = project.milestones.find(item => item.id === milestoneId);
        const fields = new FormData(form);
        const startDate = String(fields.get("startDate") || "");
        const endDate = String(fields.get("endDate") || "");
        if (startDate > endDate) return setError(form, "La fecha de término debe ser igual o posterior al inicio.");
        if (!dateInRange(startDate, project.startDate, project.endDate) || !dateInRange(endDate, project.startDate, project.endDate)) return setError(form, "Las fechas del hito deben estar dentro del rango del proyecto.");
        if (milestone && project.tasks.some(task => task.milestoneId === milestone.id && !dateInRange(task.dueDate, startDate, endDate))) return setError(form, "Ajusta primero las fechas de las tareas de este hito.");
        const values = { name: String(fields.get("name") || "").trim(), description: String(fields.get("description") || "").trim(), startDate, endDate };
        if (!values.name) return setError(form, "Escribe el nombre del hito.");
        if (milestone) Object.assign(milestone, values);
        else project.milestones.push({ id: id("milestone"), ...values });
        closeModal(); save(); showToast(milestone ? "Hito actualizado." : "Hito creado.");
    }

    function handleUserRequirementForm(form, project) {
        const reqId = form.dataset.id;
        const requirement = project.userRequirements.find(item => item.id === reqId);
        const fields = new FormData(form);
        const values = { description: String(fields.get("description") || "").trim(), priority: String(fields.get("priority") || "Media") };
        if (!values.description) return setError(form, "Escribe la descripción del requisito.");
        if (requirement) Object.assign(requirement, values);
        else project.userRequirements.push({ id: id("user-requirement"), code: nextCode("RU", project.userRequirements), ...values });
        closeModal(); save(); showToast(requirement ? "Requisito actualizado." : "Requisito de usuario creado.");
    }

    function handleSoftwareRequirementForm(form, project) {
        const reqId = form.dataset.id;
        const requirement = project.softwareRequirements.find(item => item.id === reqId);
        const fields = new FormData(form);
        const originId = String(fields.get("userRequirementId") || "");
        if (originId && !project.userRequirements.some(item => item.id === originId)) return setError(form, "El requisito de usuario relacionado ya no está disponible.");
        const values = { description: String(fields.get("description") || "").trim(), type: String(fields.get("type") || "Funcional"), priority: String(fields.get("priority") || "Media"), userRequirementId: originId };
        if (!values.description) return setError(form, "Escribe la descripción del requisito.");
        if (requirement) Object.assign(requirement, values);
        else project.softwareRequirements.push({ id: id("software-requirement"), code: nextCode("RS", project.softwareRequirements), ...values });
        closeModal(); save(); showToast(requirement ? "Requisito de software actualizado." : "Requisito de software creado.");
    }

    function handleTaskForm(form, project) {
        const taskId = form.dataset.id;
        const task = project.tasks.find(item => item.id === taskId);
        const fields = new FormData(form);
        const milestoneId = String(fields.get("milestoneId") || "");
        const userId = String(fields.get("userId") || "");
        const dueDate = String(fields.get("dueDate") || "");
        const milestone = project.milestones.find(item => item.id === milestoneId);
        if (!milestone) return setError(form, "Selecciona un hito del proyecto.");
        if (!dateInRange(dueDate, milestone.startDate, milestone.endDate)) return setError(form, "La fecha límite debe estar dentro del rango del hito.");
        if (!project.members.some(member => member.userId === userId)) return setError(form, "El responsable debe pertenecer al equipo del proyecto.");
        const softwareRequirementId = String(fields.get("softwareRequirementId") || "");
        if (softwareRequirementId && !project.softwareRequirements.some(requirement => requirement.id === softwareRequirementId)) return setError(form, "El requisito relacionado ya no está disponible.");
        const values = { title: String(fields.get("title") || "").trim(), description: String(fields.get("description") || "").trim(), milestoneId, dueDate, userId, softwareRequirementId, state: task ? String(fields.get("state") || task.state) : "Pendiente" };
        if (!values.title) return setError(form, "Escribe el título de la tarea.");
        if (task) Object.assign(task, values);
        else project.tasks.push({ id: id("task"), ...values });
        closeModal(); save(); showToast(task ? "Tarea actualizada." : "Tarea creada y asignada.");
    }

    function handleSubmit(event) {
        const form = event.target.closest("form");
        if (!form) return;
        if (form.id === "role-form") {
            event.preventDefault();
            const input = form.elements.name;
            const role = input.value.trim();
            if (!role) return showToast("Escribe el nombre del rol.");
            if (data.roles.some(item => item.toLowerCase() === role.toLowerCase())) return showToast("Ese rol ya está en el catálogo.");
            data.roles.push(role);
            input.value = "";
            save();
            showToast("Rol agregado.");
            return;
        }
        const kind = form.dataset.form;
        if (!kind) return;
        event.preventDefault();
        const project = page === "workspace" ? workspaceProject() : projectById(form.dataset.projectId || (["member", "member-role"].includes(kind) ? modalProjectId : ""));
        if (["milestone", "user-requirement", "software-requirement", "task", "member", "member-role"].includes(kind) && !project) return showToast("No se encontró el proyecto.");
        if (kind === "project") handleProjectForm(form);
        if (kind === "user") handleUserForm(form);
        if (kind === "member") handleMemberForm(form, project);
        if (kind === "member-role") handleMemberRoleForm(form, project);
        if (kind === "milestone") handleMilestoneForm(form, project);
        if (kind === "user-requirement") handleUserRequirementForm(form, project);
        if (kind === "software-requirement") handleSoftwareRequirementForm(form, project);
        if (kind === "task") handleTaskForm(form, project);
    }

    function deleteUser(userId) {
        const used = data.projects.some(project => project.members.some(member => member.userId === userId));
        if (used) return showToast("Quita primero a esta persona de sus equipos.");
        if (!window.confirm("¿Eliminar este usuario del sistema?")) return;
        data.users = data.users.filter(user => user.id !== userId);
        save(); showToast("Usuario eliminado.");
    }

    function deleteProject(projectId) {
        const project = projectById(projectId);
        if (!project || !window.confirm(`¿Eliminar el proyecto “${project.name}” y todos sus elementos?`)) return;
        data.projects = data.projects.filter(item => item.id !== projectId);
        save(); showToast("Proyecto eliminado.");
    }

    function removeMember(project, userId) {
        const member = project.members.find(item => item.userId === userId);
        if (!member) return;
        if (member.role === "Jefe de proyecto" && !project.members.some(item => item.userId !== userId && item.role === "Jefe de proyecto")) return showToast("El proyecto debe conservar al menos un jefe de proyecto.");
        if (project.tasks.some(task => task.userId === userId)) return showToast("Reasigna primero las tareas de esta persona.");
        project.members = project.members.filter(item => item.userId !== userId);
        save();
        showToast("Integrante retirado del proyecto.");
        showTeam(project);
    }

    function deleteMilestone(project, milestoneId) {
        if (project.tasks.some(task => task.milestoneId === milestoneId)) return showToast("El hito tiene tareas. Elimínalas o asígnalas a otro hito primero.");
        project.milestones = project.milestones.filter(item => item.id !== milestoneId);
        save(); showToast("Hito eliminado.");
    }

    function deleteUserRequirement(project, requirementId) {
        if (project.softwareRequirements.some(item => item.userRequirementId === requirementId)) return showToast("Hay requisitos de software vinculados. Edita esos vínculos primero.");
        project.userRequirements = project.userRequirements.filter(item => item.id !== requirementId);
        save(); showToast("Requisito de usuario eliminado.");
    }

    function deleteSoftwareRequirement(project, requirementId) {
        if (project.tasks.some(item => item.softwareRequirementId === requirementId)) return showToast("Hay tareas vinculadas. Edita o elimina esas tareas primero.");
        project.softwareRequirements = project.softwareRequirements.filter(item => item.id !== requirementId);
        save(); showToast("Requisito de software eliminado.");
    }

    function handleAction(action, element) {
        const project = page === "workspace" ? workspaceProject() : (projectById(element.dataset.id) || (action === "remove-member" ? projectById(modalProjectId) : null));
        if (action === "close-modal") return closeModal();
        if (action === "new-project") return showProjectForm(null);
        if (action === "edit-project") return showProjectForm(project);
        if (action === "delete-project") return deleteProject(element.dataset.id);
        if (action === "new-user") return showUserForm(null);
        if (action === "edit-user") return showUserForm(data.users.find(user => user.id === element.dataset.id));
        if (action === "delete-user") return deleteUser(element.dataset.id);
        if (action === "delete-role") {
            const role = element.dataset.role;
            if (role === "Jefe de proyecto") return showToast("El rol de jefe de proyecto es necesario para crear proyectos.");
            if (data.projects.some(item => item.members.some(member => member.role === role))) return showToast("Cambia primero el rol de los integrantes que lo usan.");
            data.roles = data.roles.filter(item => item !== role);
            save(); return showToast("Rol eliminado.");
        }
        if (action === "open-team") return project ? showTeam(project) : showToast("No se encontró el proyecto.");
        if (!project) return;
        if (action === "remove-member") return removeMember(project, element.dataset.userId);
        if (action === "new-milestone") return showMilestoneForm(project, null);
        if (action === "edit-milestone") return showMilestoneForm(project, project.milestones.find(item => item.id === element.dataset.id));
        if (action === "delete-milestone") return deleteMilestone(project, element.dataset.id);
        if (action === "new-user-requirement") return showUserRequirementForm(project, null);
        if (action === "edit-user-requirement") return showUserRequirementForm(project, project.userRequirements.find(item => item.id === element.dataset.id));
        if (action === "delete-user-requirement") return deleteUserRequirement(project, element.dataset.id);
        if (action === "new-software-requirement") return showSoftwareRequirementForm(project, null);
        if (action === "edit-software-requirement") return showSoftwareRequirementForm(project, project.softwareRequirements.find(item => item.id === element.dataset.id));
        if (action === "delete-software-requirement") return deleteSoftwareRequirement(project, element.dataset.id);
        if (action === "new-task") return showTaskForm(project, null);
        if (action === "edit-task") return showTaskForm(project, project.tasks.find(item => item.id === element.dataset.id));
        if (action === "delete-task") {
            project.tasks = project.tasks.filter(item => item.id !== element.dataset.id);
            save(); return showToast("Tarea eliminada.");
        }
    }

    document.addEventListener("click", event => {
        const view = event.target.closest("[data-view]");
        if (view) {
            dashboardView = view.dataset.view;
            renderDashboard();
            return;
        }
        const tab = event.target.closest("[data-tab]");
        if (tab) {
            workspaceTab = tab.dataset.tab;
            renderWorkspace();
            return;
        }
        const tabLink = event.target.closest("[data-tab-link]");
        if (tabLink) {
            workspaceTab = tabLink.dataset.tabLink;
            renderWorkspace();
            return;
        }
        const actionElement = event.target.closest("[data-action]");
        if (actionElement) handleAction(actionElement.dataset.action, actionElement);
    });

    document.addEventListener("submit", handleSubmit);

    document.addEventListener("change", event => {
        const control = event.target.closest('[data-action="task-state"]');
        if (!control) return;
        const project = workspaceProject();
        const task = project && project.tasks.find(item => item.id === control.dataset.id);
        if (!task || !TASK_STATES.includes(control.value)) return;
        task.state = control.value;
        save();
        showToast("Estado de la tarea actualizado.");
    });

    function render() {
        if (page === "workspace") renderWorkspace();
        else renderDashboard();
    }

    render();
}());
