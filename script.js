// script.js
class CyberNexus {
    constructor() {
        this.teams = JSON.parse(localStorage.getItem('teams')) || [];
        this.members = JSON.parse(localStorage.getItem('members')) || [];
        this.currentTeamId = null;
        this.sortDirections = {};
        this.themes = ['light', 'dark', 'pro'];
        this.currentThemeIndex = 0;
        this.initMatrix();
        this.initTheme();
        this.bindEvents();
        this.renderAll();
    }

    initMatrix() {
        const canvas = document.getElementById('matrix-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ';
        const fontSize = 14;
        const columns = canvas.width / fontSize;
        const drops = Array(Math.floor(columns)).fill(1);
        function draw() {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#00ffff';
            ctx.font = `${fontSize}px monospace`;
            drops.forEach((y, i) => {
                const text = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(text, i * fontSize, y * fontSize);
                if (y * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
                drops[i]++;
            });
        }
        setInterval(draw, 50);
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }

    initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.currentThemeIndex = this.themes.indexOf(savedTheme);
        if (this.currentThemeIndex === -1) this.currentThemeIndex = 0;
        document.documentElement.setAttribute('data-theme', savedTheme);
        const toggle = document.getElementById('theme-toggle');
        if (toggle) {
            toggle.addEventListener('click', () => {
                this.currentThemeIndex = (this.currentThemeIndex + 1) % this.themes.length;
                const newTheme = this.themes[this.currentThemeIndex];
                document.documentElement.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
                toggle.textContent = newTheme === 'light' ? '🌙 Dark' : newTheme === 'dark' ? '🎨 Pro' : '☀️ Light';
            });
            toggle.textContent = savedTheme === 'light' ? '🌙 Dark' : savedTheme === 'dark' ? '🎨 Pro' : '☀️ Light';
        }
    }

    bindEvents() {
        // Forms
        const addTeamForm = document.getElementById('add-team-form');
        if (addTeamForm) {
            addTeamForm.addEventListener('submit', (e) => this.handleAddTeam(e));
        }
        const addMemberForm = document.getElementById('add-member-form');
        if (addMemberForm) {
            addMemberForm.addEventListener('submit', (e) => this.handleAddMember(e));
        }

        // Search
        const adminSearch = document.getElementById('search-members-admin');
        if (adminSearch) {
            adminSearch.addEventListener('input', this.debounce((e) => this.renderMembersTable(e.target.value), 300));
        }
        const teamSearch = document.getElementById('search-nodes');
        if (teamSearch) {
            teamSearch.addEventListener('input', this.debounce((e) => {
                if (this.currentTeamId) this.renderTeamMembers(this.currentTeamId, e.target.value);
            }, 300));
        }

        // Sort
        document.querySelectorAll('.sortable').forEach(th => {
            th.addEventListener('click', () => this.handleSort(th));
        });

        // Select All
        const selectAll = document.getElementById('select-all');
        if (selectAll) {
            selectAll.addEventListener('change', (e) => {
                const checkboxes = document.querySelectorAll('#members-table tbody input[type="checkbox"]');
                checkboxes.forEach(cb => cb.checked = e.target.checked);
                this.toggleBulkDelete();
            });
        }

        // Checkbox changes
        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('member-select')) {
                this.toggleBulkDelete();
            }
        });

        // Import CSV
        const importCsv = document.getElementById('import-csv');
        if (importCsv) {
            importCsv.addEventListener('change', (e) => this.handleImportCSV(e));
        }

        // Back to Grid
        const backBtn = document.getElementById('back-to-grid');
        if (backBtn) {
            backBtn.addEventListener('click', () => this.showSquadsGrid());
        }

        // Modal Close
        const modal = document.getElementById('edit-modal');
        if (modal) {
            window.addEventListener('click', (e) => {
                if (e.target === modal) modal.style.display = 'none';
            });
            const closeBtn = document.querySelector('.close');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => modal.style.display = 'none');
            }
        }

        // Squad Click
        document.addEventListener('click', (e) => {
            if (e.target.closest('.squad-item')) {
                const id = parseInt(e.target.closest('.squad-item').dataset.id);
                this.showSquadHolo(id);
            }
        });
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func.apply(this, args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    saveData() {
        try {
            localStorage.setItem('teams', JSON.stringify(this.teams));
            localStorage.setItem('members', JSON.stringify(this.members));
        } catch (e) {
            console.error('Storage error:', e);
            this.showToast('Storage error occurred', 'error');
        }
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('show');
            setTimeout(() => toast.remove(), 3000);
        }, 10);
    }

    // Add Team
    handleAddTeam(e) {
        e.preventDefault();
        const name = document.getElementById('team-name').value.trim();
        const desc = document.getElementById('team-desc').value.trim();
        if (!name || !desc) return this.showToast('Please fill all fields', 'error');
        const id = Date.now();
        this.teams.push({ id, name, description: desc });
        this.saveData();
        this.renderTeamsTable();
        this.renderSquadsGrid();
        this.updateAnalytics();
        this.renderStatusChart();
        e.target.reset();
        this.showToast('Team added successfully', 'success');
    }

    // Add Member
    handleAddMember(e) {
        e.preventDefault();
        const name = document.getElementById('member-name').value.trim();
        const email = document.getElementById('member-email').value.trim();
        const role = document.getElementById('member-role').value;
        const teamSelect = document.getElementById('member-team');
        const teamId = parseInt(teamSelect.value);
        if (!name || !email || !role || !teamId) return this.showToast('Please fill all fields', 'error');
        const id = Date.now();
        this.members.push({ id, name, email, role, teamId, status: 'Available' });
        this.saveData();
        this.renderMembersTable('');
        this.renderTeamsTable();
        this.updateAnalytics();
        this.renderStatusChart();
        this.loadTeamOptions();
        e.target.reset();
        this.showToast('Member added successfully', 'success');
    }

    loadTeamOptions() {
        const select = document.getElementById('member-team');
        if (select) {
            select.innerHTML = '<option value="">Select Team</option>';
            this.teams.forEach(team => {
                const option = document.createElement('option');
                option.value = team.id;
                option.textContent = team.name;
                select.appendChild(option);
            });
        }
    }

    // Render Teams Table
    renderTeamsTable() {
        const tbody = document.querySelector('#teams-table tbody');
        if (!tbody) return;
        tbody.innerHTML = '';
        this.teams.forEach(team => {
            const memberCount = this.members.filter(m => m.teamId === team.id).length;
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${team.name}</td>
                <td>${team.description}</td>
                <td>${memberCount}</td>
                <td>
                    <button class="action-btn edit" onclick="nexus.editTeam(${team.id})">Edit</button>
                    <button class="action-btn delete" onclick="nexus.deleteTeam(${team.id})">Delete</button>
                </td>
            `;
        });
    }

    // Render Members Table
    renderMembersTable(query = '') {
        const tbody = document.querySelector('#members-table tbody');
        if (!tbody) return;
        let filtered = [...this.members];
        if (query) {
            filtered = filtered.filter(m => 
                m.name.toLowerCase().includes(query.toLowerCase()) || 
                m.role.toLowerCase().includes(query.toLowerCase())
            );
        }
        tbody.innerHTML = '';
        filtered.forEach(member => {
            const team = this.teams.find(t => t.id === member.teamId);
            const row = tbody.insertRow();
            row.innerHTML = `
                <td><input type="checkbox" class="member-select" value="${member.id}"></td>
                <td>${member.name}</td>
                <td>${member.email}</td>
                <td>${member.role}</td>
                <td>${team ? team.name : 'Unassigned'}</td>
                <td><span class="status ${member.status?.toLowerCase().replace(' ', '-')}">${member.status || 'Available'}</span></td>
                <td>
                    <button class="action-btn edit" onclick="nexus.editMember(${member.id})">Edit</button>
                    <button class="action-btn delete" onclick="nexus.deleteMember(${member.id})">Delete</button>
                </td>
            `;
        });
        this.toggleBulkDelete();
    }

    toggleBulkDelete() {
        const checkedCount = document.querySelectorAll('.member-select:checked').length;
        const btn = document.getElementById('bulk-delete');
        if (btn) {
            btn.disabled = checkedCount === 0;
            btn.textContent = checkedCount > 0 ? `Delete Selected (${checkedCount})` : 'Bulk Delete';
        }
    }

    // Sort Handler
    handleSort(th) {
        const table = th.closest('table');
        const tbody = table.querySelector('tbody');
        if (!tbody) return;
        const column = th.dataset.sort;
        let direction = this.sortDirections[column] || 'asc';
        direction = direction === 'asc' ? 'desc' : 'asc';
        this.sortDirections[column] = direction;

        // Update headers
        table.querySelectorAll('.sortable').forEach(h => h.classList.remove('asc', 'desc'));
        th.classList.add(direction);

        // Sort rows
        const rows = Array.from(tbody.querySelectorAll('tr'));
        rows.sort((a, b) => {
            let aVal = a.cells[th.cellIndex].textContent.trim();
            let bVal = b.cells[th.cellIndex].textContent.trim();
            if (column === 'status') {
                const order = { 'available': 0, 'busy': 1, 'on-leave': 2 };
                aVal = order[aVal.toLowerCase()] ?? 3;
                bVal = order[bVal.toLowerCase()] ?? 3;
            } else if (column === 'team') {
                aVal = a.cells[th.cellIndex].textContent.toLowerCase();
                bVal = b.cells[th.cellIndex].textContent.toLowerCase();
            } else if (['members', 'name', 'role', 'email'].includes(column)) {
                aVal = aVal.toLowerCase();
                bVal = bVal.toLowerCase();
            }
            return direction === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
        });
        rows.forEach(row => tbody.appendChild(row));
    }

    // Edit Team
    editTeam(id) {
        const team = this.teams.find(t => t.id === id);
        if (!team) return;
        this.openEditModal('team', team);
    }

    // Edit Member
    editMember(id) {
        const member = this.members.find(m => m.id === id);
        if (!member) return;
        this.openEditModal('member', member);
    }

    openEditModal(type, entity) {
        const modal = document.getElementById('edit-modal');
        const title = document.getElementById('modal-title');
        const form = document.getElementById('edit-form');
        if (!modal || !title || !form) return;
        title.textContent = type === 'team' ? 'Edit Team' : 'Edit Member';
        let fields = '';
        if (type === 'team') {
            fields = `
                <div class="input-group">
                    <label for="edit-name" class="input-label">Team Name</label>
                    <input type="text" id="edit-name" value="${entity.name}" required>
                </div>
                <div class="input-group">
                    <label for="edit-desc" class="input-label">Description</label>
                    <textarea id="edit-desc">${entity.description}</textarea>
                </div>
                <input type="hidden" id="edit-id" value="${entity.id}">
            `;
        } else {
            fields = `
                <div class="input-group">
                    <label for="edit-name" class="input-label">Name</label>
                    <input type="text" id="edit-name" value="${entity.name}" required>
                </div>
                <div class="input-group">
                    <label for="edit-email" class="input-label">Email</label>
                    <input type="email" id="edit-email" value="${entity.email}" required>
                </div>
                <div class="input-group">
                    <label for="edit-role" class="input-label">Role</label>
                    <select id="edit-role" required>
                        <option value="Developer" ${entity.role === 'Developer' ? 'selected' : ''}>💻 Developer</option>
                        <option value="Designer" ${entity.role === 'Designer' ? 'selected' : ''}>🎨 Designer</option>
                        <option value="Manager" ${entity.role === 'Manager' ? 'selected' : ''}>👨‍💼 Manager</option>
                    </select>
                </div>
                <div class="input-group">
                    <label for="edit-team" class="input-label">Team</label>
                    <select id="edit-team" required>
                        <option value="">Select Team</option>
                        ${this.teams.map(t => `<option value="${t.id}" ${entity.teamId === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}
                    </select>
                </div>
                <div class="input-group">
                    <label for="edit-status" class="input-label">Status</label>
                    <select id="edit-status">
                        <option value="Available" ${entity.status === 'Available' ? 'selected' : ''}>🟢 Available</option>
                        <option value="Busy" ${entity.status === 'Busy' ? 'selected' : ''}>🔴 Busy</option>
                        <option value="On Leave" ${entity.status === 'On Leave' ? 'selected' : ''}>🟡 On Leave</option>
                    </select>
                </div>
                <input type="hidden" id="edit-id" value="${entity.id}">
            `;
        }
        form.innerHTML = fields + '<button type="submit" class="btn btn-primary">Save Changes</button>';
        form.onsubmit = (e) => {
            e.preventDefault();
            this.handleEditSubmit(type, entity.id);
            modal.style.display = 'none';
        };
        modal.style.display = 'block';
    }

    handleEditSubmit(type, id) {
        const editName = document.getElementById('edit-name');
        if (!editName) return;
        if (type === 'team') {
            const team = this.teams.find(t => t.id === id);
            if (team) {
                team.name = editName.value.trim();
                const editDesc = document.getElementById('edit-desc');
                if (editDesc) team.description = editDesc.value.trim();
                this.saveData();
                this.renderTeamsTable();
                this.renderSquadsGrid();
                this.loadTeamOptions();
                this.showToast('Team updated successfully', 'success');
            }
        } else {
            const member = this.members.find(m => m.id === id);
            if (member) {
                member.name = editName.value.trim();
                const editEmail = document.getElementById('edit-email');
                if (editEmail) member.email = editEmail.value.trim();
                const editRole = document.getElementById('edit-role');
                if (editRole) member.role = editRole.value;
                const editTeam = document.getElementById('edit-team');
                if (editTeam) member.teamId = parseInt(editTeam.value);
                const editStatus = document.getElementById('edit-status');
                if (editStatus) member.status = editStatus.value;
                this.saveData();
                this.renderMembersTable(document.getElementById('search-members-admin')?.value || '');
                this.renderTeamsTable();
                this.updateAnalytics();
                this.renderStatusChart();
                if (this.currentTeamId) {
                    this.renderTeamMembers(this.currentTeamId, document.getElementById('search-nodes')?.value || '');
                }
                this.showToast('Member updated successfully', 'success');
            }
        }
    }

    // Delete Team
    deleteTeam(id) {
        if (!confirm('Are you sure you want to delete this team? Members will be unassigned.')) return;
        this.teams = this.teams.filter(t => t.id !== id);
        this.members.forEach(m => { if (m.teamId === id) m.teamId = null; });
        this.saveData();
        this.renderTeamsTable();
        this.renderMembersTable(document.getElementById('search-members-admin')?.value || '');
        this.renderSquadsGrid();
        this.updateAnalytics();
        this.renderStatusChart();
        this.showToast('Team deleted successfully', 'success');
    }

    // Delete Member
    deleteMember(id) {
        if (!confirm('Are you sure you want to delete this member?')) return;
        this.members = this.members.filter(m => m.id !== id);
        this.saveData();
        this.renderMembersTable(document.getElementById('search-members-admin')?.value || '');
        this.renderTeamsTable();
        this.updateAnalytics();
        this.renderStatusChart();
        if (this.currentTeamId) {
            this.renderTeamMembers(this.currentTeamId, document.getElementById('search-nodes')?.value || '');
        }
        this.showToast('Member deleted successfully', 'success');
    }

    // Bulk Delete
    bulkDelete() {
        const selected = Array.from(document.querySelectorAll('.member-select:checked')).map(cb => parseInt(cb.value));
        if (selected.length === 0 || !confirm(`Are you sure you want to delete ${selected.length} selected members?`)) return;
        this.members = this.members.filter(m => !selected.includes(m.id));
        this.saveData();
        this.renderMembersTable(document.getElementById('search-members-admin')?.value || '');
        this.renderTeamsTable();
        this.updateAnalytics();
        this.renderStatusChart();
        const selectAll = document.getElementById('select-all');
        if (selectAll) selectAll.checked = false;
        this.showToast(`${selected.length} members deleted successfully`, 'success');
    }

    // Team View
    renderSquadsGrid() {
        const grid = document.getElementById('squads-grid');
        if (!grid) return;
        grid.innerHTML = '';
        this.teams.forEach(team => {
            const count = this.members.filter(m => m.teamId === team.id).length;
            const div = document.createElement('div');
            div.className = 'squad-item';
            div.dataset.id = team.id;
            div.innerHTML = `
                <div class="squad-name">${team.name}</div>
                <div class="squad-desc">${team.description}</div>
                <div class="squad-count">Members: ${count}</div>
            `;
            grid.appendChild(div);
        });
    }

    showSquadHolo(teamId) {
        this.currentTeamId = teamId;
        const squadsSection = document.getElementById('squads-section');
        const holoSection = document.getElementById('squad-holo');
        if (squadsSection) squadsSection.style.display = 'none';
        if (holoSection) holoSection.style.display = 'block';
        const team = this.teams.find(t => t.id === teamId);
        if (!team) return;
        document.getElementById('holo-title').textContent = team.name;
        document.getElementById('holo-directive').textContent = team.description;
        const teamSearch = document.getElementById('search-nodes');
        if (teamSearch) teamSearch.value = '';
        this.renderTeamMembers(teamId, '');
    }

    renderTeamMembers(teamId, query = '') {
        const tbody = document.querySelector('#nodes-table tbody');
        if (!tbody) return;
        let filtered = [...this.members.filter(m => m.teamId === teamId)];
        if (query) {
            filtered = filtered.filter(m => 
                m.name.toLowerCase().includes(query.toLowerCase()) || 
                m.role.toLowerCase().includes(query.toLowerCase())
            );
        }
        tbody.innerHTML = '';
        filtered.forEach(member => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${member.name}</td>
                <td>${member.role}</td>
                <td>${member.email}</td>
                <td><span class="status ${member.status?.toLowerCase().replace(' ', '-')}">${member.status || 'Available'}</span></td>
                <td>
                    <select onchange="nexus.updateStatus(${member.id}, this.value)" class="status-sync">
                        <option value="Available" ${member.status === 'Available' ? 'selected' : ''}>🟢 Available</option>
                        <option value="Busy" ${member.status === 'Busy' ? 'selected' : ''}>🔴 Busy</option>
                        <option value="On Leave" ${member.status === 'On Leave' ? 'selected' : ''}>🟡 On Leave</option>
                    </select>
                </td>
            `;
        });
    }

    updateStatus(id, status) {
        const member = this.members.find(m => m.id === id);
        if (member) {
            member.status = status;
            this.saveData();
            this.updateAnalytics();
            this.renderStatusChart();
            this.renderMembersTable(document.getElementById('search-members-admin')?.value || '');
            this.showToast('Status updated successfully', 'success');
        }
    }

    showSquadsGrid() {
        const holoSection = document.getElementById('squad-holo');
        const squadsSection = document.getElementById('squads-section');
        if (holoSection) holoSection.style.display = 'none';
        if (squadsSection) squadsSection.style.display = 'block';
        this.currentTeamId = null;
    }

    // CSV Export
    exportToCSV() {
        let csv = 'Name,Email,Role,Team,Status\n';
        this.members.forEach(m => {
            const team = this.teams.find(t => t.id === m.teamId);
            csv += `"${m.name.replace(/"/g, '""')}","${m.email.replace(/"/g, '""')}","${m.role.replace(/"/g, '""')}","${(team ? team.name : 'Unassigned').replace(/"/g, '""')}","${(m.status || 'Available').replace(/"/g, '""')}"\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'team-members.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.showToast('Data exported successfully', 'success');
    }

    // CSV Import
    handleImportCSV(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const lines = ev.target.result.split('\n').slice(1);
            let imported = 0;
            lines.forEach((line, index) => {
                if (!line.trim()) return;
                const parts = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // Better CSV split
                if (parts.length < 5) return;
                const [name, email, role, teamName, status] = parts.map(p => p.replace(/"/g, '').trim());
                if (name && email && role) {
                    const team = this.teams.find(t => t.name.toLowerCase() === teamName.toLowerCase());
                    const teamId = team ? team.id : this.teams[0]?.id || null;
                    const id = Date.now() + index;
                    this.members.push({ id, name, email, role, teamId, status: status || 'Available' });
                    imported++;
                }
            });
            this.saveData();
            this.renderMembersTable(document.getElementById('search-members-admin')?.value || '');
            this.renderTeamsTable();
            this.updateAnalytics();
            this.renderStatusChart();
            this.showToast(`${imported} members imported successfully`, 'success');
            e.target.value = ''; // Reset file input
        };
        reader.readAsText(file);
    }

    // Analytics
    updateAnalytics() {
        const totalTeamsEl = document.getElementById('total-teams');
        const totalMembersEl = document.getElementById('total-members');
        const availableEl = document.getElementById('available-count');
        if (totalTeamsEl) totalTeamsEl.textContent = this.teams.length;
        if (totalMembersEl) totalMembersEl.textContent = this.members.length;
        if (availableEl) availableEl.textContent = this.members.filter(m => m.status === 'Available').length;
    }

    // Status Chart with Labels
    renderStatusChart() {
        const canvas = document.getElementById('status-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const total = this.members.length;
        if (total === 0) {
            ctx.font = 'bold 16px Orbitron, monospace';
            ctx.fillStyle = 'var(--text-primary)';
            ctx.textAlign = 'center';
            ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
            return;
        }
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY, 100) - 20;
        let startAngle = -Math.PI / 2;
        const statuses = [
            { key: 'Available', color: '#28a745', count: this.members.filter(m => m.status === 'Available').length },
            { key: 'Busy', color: '#dc3545', count: this.members.filter(m => m.status === 'Busy').length },
            { key: 'On Leave', color: '#ffc107', count: this.members.filter(m => m.status === 'On Leave').length }
        ];
        const totalCount = statuses.reduce((sum, s) => sum + s.count, 0);
        let endAngles = [];
        statuses.forEach(status => {
            const value = status.count / totalCount;
            if (value > 0) {
                const endAngle = startAngle + (value * 2 * Math.PI);
                ctx.beginPath();
                ctx.moveTo(centerX, centerY);
                ctx.arc(centerX, centerY, radius, startAngle, endAngle);
                ctx.closePath();
                ctx.fillStyle = status.color;
                ctx.fill();
                ctx.strokeStyle = status.color;
                ctx.lineWidth = 2;
                ctx.stroke();
                endAngles.push({ key: status.key, midAngle: (startAngle + endAngle) / 2, percentage: Math.round(value * 100) });
                startAngle = endAngle;
            }
        });
        // Add legend below the chart
        const legendY = centerY + radius + 30;
        ctx.font = 'bold 12px Orbitron, monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'var(--text-primary)';
        endAngles.forEach((label, i) => {
            const legendX = 20 + (i * 120);
            // Color box
            ctx.fillStyle = label.key === 'Available' ? '#28a745' : label.key === 'Busy' ? '#dc3545' : '#ffc107';
            ctx.fillRect(legendX, legendY - 10, 10, 10);
            // Text
            ctx.fillStyle = 'var(--text-primary)';
            ctx.fillText(`${label.key}: ${label.percentage}%`, legendX + 15, legendY);
        });
    }

    renderAll() {
        this.loadTeamOptions();
        this.renderTeamsTable();
        this.renderMembersTable('');
        this.renderSquadsGrid();
        this.updateAnalytics();
        this.renderStatusChart();
        // Stagger fade-ins
        const fadeIns = document.querySelectorAll('.fade-in');
        fadeIns.forEach((el, i) => {
            el.style.animationDelay = `${i * 0.2}s`;
        });
    }
}

// Global instance
const nexus = new CyberNexus();

// Bulk Delete Button
const bulkBtn = document.getElementById('bulk-delete');
if (bulkBtn) {
    bulkBtn.addEventListener('click', () => nexus.bulkDelete());
}

// Toast Styles
const toastCSS = `
.toast {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 5px;
    color: white;
    z-index: 1001;
    transform: translateX(400px);
    transition: transform 0.3s ease;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}
.toast-success {
    background: linear-gradient(45deg, #28a745, #20c997);
    box-shadow: 0 0 20px rgba(40,167,69,0.5);
}
.toast-error {
    background: linear-gradient(45deg, #dc3545, #fd7e14);
    box-shadow: 0 0 20px rgba(220,53,69,0.5);
}
.toast.show {
    transform: translateX(0);
}
.status-sync {
    padding: 5px;
    border: 1px solid var(--neon-blue);
    border-radius: 5px;
    background: rgba(255,255,255,0.7);
    color: var(--text-primary);
}
`;
const style = document.createElement('style');
style.textContent = toastCSS;
document.head.appendChild(style);