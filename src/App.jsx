import React, { useState, useMemo, useEffect } from 'react';
import { Search, MapPin, User, Clock, Briefcase, ChevronRight, X, Filter, RefreshCw, Plus, Trash2, Sun, Moon } from 'lucide-react';
import employeesData from './data.json';
import { differenceInMonths, parse, format } from 'date-fns';

// ── Tenure logic ───────────────────────────────────────────────────────────────
const getTenureInfo = (admissionDate) => {
    if (!admissionDate) return { text: 'N/A', category: 'Desconhecido', color: '#6B7280' };
    try {
        const date = parse(admissionDate, 'dd/MM/yyyy', new Date());
        const totalMonths = differenceInMonths(new Date(), date);
        const years = Math.floor(totalMonths / 12);
        const months = totalMonths % 12;
        const text = years === 0 ? `${months}m` : `${years}a ${months}m`;

        if (totalMonths < 3) return { text, category: 'ATÉ 3 MESES', color: '#EAB308' };
        if (totalMonths < 12) return { text, category: '3 MESES A 1 ANO', color: '#22C55E' };
        if (totalMonths < 36) return { text, category: '1 A 3 ANOS', color: '#3B82F6' };
        if (totalMonths < 60) return { text, category: '3 A 5 ANOS', color: '#92400E' };
        return { text, category: 'ACIMA DE 5 ANOS', color: '#D4AF37' };
    } catch { return { text: 'N/A', category: 'Erro', color: '#6B7280' }; }
};

// ── EmployeeCard ───────────────────────────────────────────────────────────────
const EmployeeCard = ({ employee, onClick, index }) => {
    const tenure = getTenureInfo(employee.admissao);

    return (
        <div
            onClick={() => onClick(employee)}
            className="card-lift glass gradient-border rounded-2xl overflow-hidden cursor-pointer animate-fade-in-up"
            style={{ animationDelay: `${index * 40}ms`, animationFillMode: 'both' }}
        >
            {/* Photo */}
            <div className="relative aspect-[4/5] bg-black/30 flex items-center justify-center overflow-hidden">
                <div
                    className="absolute inset-2 rounded-xl overflow-hidden z-10"
                    style={{
                        border: `3px solid ${tenure.color}`,
                        boxShadow: `0 0 20px ${tenure.color}40, inset 0 0 20px ${tenure.color}10`
                    }}
                >
                    {employee.foto ? (
                        <img
                            src={employee.foto}
                            alt={employee.nome}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-white/3">
                            <User className="w-12 h-12 opacity-10" />
                        </div>
                    )}
                </div>

                {/* Gradient overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/60 to-transparent p-4 z-20">
                    <p className="text-white font-black text-xs truncate uppercase tracking-tight">{employee.nome}</p>
                    <p className="text-xs font-bold uppercase truncate mt-0.5" style={{ color: tenure.color }}>{employee.cargo}</p>
                </div>

                {/* Tenure badge */}
                <div
                    className="absolute top-3 right-3 z-30 px-2.5 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-1"
                    style={{
                        background: `${tenure.color}20`,
                        border: `1px solid ${tenure.color}50`,
                        color: tenure.color,
                        backdropFilter: 'blur(10px)',
                    }}
                >
                    <Clock className="w-3 h-3" />
                    {tenure.text}
                </div>

                {/* Dot indicator */}
                <div
                    className="absolute top-3 left-3 z-30 w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: tenure.color, boxShadow: `0 0 8px ${tenure.color}` }}
                    title={tenure.category}
                />
            </div>

            {/* Footer */}
            <div className="px-4 py-3 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-1.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#00b2b2' }} />
                    <span className="text-[10px] uppercase font-black tracking-tight text-white/50 truncate">{employee.area}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/20 flex-shrink-0" />
            </div>
        </div>
    );
};

// ── Modal ──────────────────────────────────────────────────────────────────────
const Modal = ({ employee, onClose, onRemove }) => {
    if (!employee) return null;
    const tenure = getTenureInfo(employee.admissao);

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-xl animate-fade-in-up">
            <div
                className="w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2rem] overflow-hidden"
                style={{
                    background: 'rgba(6, 11, 20, 0.95)',
                    border: '1px solid rgba(0,178,178,0.15)',
                    boxShadow: '0 40px 80px rgba(0,0,0,0.8), 0 0 60px rgba(0,178,178,0.1)',
                    backdropFilter: 'blur(40px)',
                }}
            >
                {/* Photo header */}
                <div className="relative h-64 bg-black/50 flex items-center justify-center overflow-hidden">
                    {employee.foto ? (
                        <img src={employee.foto} alt={employee.nome} className="w-full h-full object-cover" />
                    ) : (
                        <User className="w-28 h-28 text-white/10" />
                    )}
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060b14] via-transparent to-transparent" />

                    <button onClick={onClose} className="absolute top-5 right-5 bg-black/60 backdrop-blur-md p-3 rounded-full hover:bg-black/80 transition-colors border border-white/10 z-10">
                        <X className="w-5 h-5 text-white" />
                    </button>
                    <button onClick={() => onRemove(employee)} className="absolute top-5 left-5 bg-red-500/10 backdrop-blur-md p-3 rounded-full hover:bg-red-500/30 transition-colors border border-red-500/20 z-10 group">
                        <Trash2 className="w-5 h-5 text-red-400 group-hover:text-red-300" />
                    </button>
                </div>

                {/* Details */}
                <div className="p-8 -mt-2">
                    <h2 className="text-3xl font-black uppercase tracking-tight leading-none mb-2">{employee.nome}</h2>
                    <div className="flex flex-wrap gap-2 mb-8">
                        <span className="px-4 py-1.5 rounded-full text-[11px] font-black uppercase text-white pulse-glow" style={{ background: '#00b2b2', boxShadow: '0 4px 20px rgba(0,178,178,0.4)' }}>
                            {employee.cargo}
                        </span>
                        <span className="px-4 py-1.5 glass rounded-full text-[11px] font-black uppercase" style={{ color: '#00b2b2' }}>
                            {employee.area}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { label: 'Líder Direto', value: employee.lider || 'NÃO INFORMADO', icon: User },
                            { label: 'Admissão', value: employee.admissao, icon: Clock },
                            { label: 'Escala / Turno', value: employee.escala, icon: Briefcase },
                            { label: 'Coordenação', value: employee.coordenacao, icon: MapPin },
                        ].map((item, i) => (
                            <div key={i} className="glass-strong rounded-xl p-4">
                                <p className="text-[9px] uppercase font-black tracking-widest mb-1.5 opacity-60" style={{ color: '#00b2b2' }}>{item.label}</p>
                                <p className="text-xs font-black flex items-center gap-2 leading-tight uppercase text-white/80">
                                    <item.icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#00b2b2' }} />
                                    {item.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="px-8 pb-8">
                    <button
                        onClick={onClose}
                        className="w-full py-5 rounded-2xl font-black uppercase tracking-[0.15em] text-[11px] text-white transition-all active:scale-95"
                        style={{
                            background: 'linear-gradient(135deg, #00b2b2, #007a7a)',
                            boxShadow: '0 20px 40px rgba(0,178,178,0.35)',
                        }}
                    >
                        Concluir Visualização
                    </button>
                </div>
            </div>
        </div>
    );
};

// ── AddFormModal ───────────────────────────────────────────────────────────────
const AddFormModal = ({ onClose, onAdd, filterOptions }) => {
    const [formData, setFormData] = useState({
        nome: '',
        cargo: '',
        admissao: format(new Date(), 'dd/MM/yyyy'),
        area: filterOptions.areas[1] || '',
        escala: filterOptions.shifts[1] || '',
        lider: filterOptions.leaders[1] || '',
        coordenacao: 'TATIANE SILVA',
    });

    const field = (label, content) => (
        <div>
            <label className="text-[10px] font-black uppercase tracking-widest mb-2 block opacity-60" style={{ color: '#00b2b2' }}>{label}</label>
            {content}
        </div>
    );

    const inputCls = "w-full rounded-xl px-4 py-3 text-sm font-bold uppercase text-white transition-all";
    const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
            <div
                className="w-full max-w-lg rounded-3xl overflow-hidden animate-fade-in-up"
                style={{
                    background: 'rgba(6,11,20,0.97)',
                    border: '1px solid rgba(0,178,178,0.2)',
                    boxShadow: '0 40px 80px rgba(0,0,0,0.8), 0 0 60px rgba(0,178,178,0.1)',
                }}
            >
                <div className="p-8">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h2 className="text-2xl font-black uppercase tracking-tight shimmer-text">Novo Funcionário</h2>
                            <p className="text-white/30 text-xs mt-1 font-semibold">Preencha os dados abaixo</p>
                        </div>
                        <button onClick={onClose} className="glass p-2.5 rounded-full hover:border-red-500/30 transition-colors">
                            <X className="w-5 h-5 text-white/60" />
                        </button>
                    </div>

                    <div className="space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar pr-1">
                        {field('Nome Completo',
                            <input type="text" className={inputCls} style={inputStyle} placeholder="Nome..."
                                value={formData.nome} onChange={e => setFormData({ ...formData, nome: e.target.value.toUpperCase() })} />
                        )}
                        <div className="grid grid-cols-2 gap-3">
                            {field('Cargo',
                                <input type="text" className={inputCls} style={inputStyle} placeholder="Cargo..."
                                    value={formData.cargo} onChange={e => setFormData({ ...formData, cargo: e.target.value.toUpperCase() })} />
                            )}
                            {field('Admissão',
                                <input type="text" className={inputCls} style={inputStyle} placeholder="DD/MM/AAAA"
                                    value={formData.admissao} onChange={e => setFormData({ ...formData, admissao: e.target.value })} />
                            )}
                        </div>
                        {field('Setor',
                            <select className={inputCls} style={inputStyle} value={formData.area} onChange={e => setFormData({ ...formData, area: e.target.value })}>
                                {filterOptions.areas.filter(a => a !== 'TODOS').map(a => <option key={a} value={a} className="bg-gray-950">{a}</option>)}
                            </select>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                            {field('Turno',
                                <select className={inputCls} style={inputStyle} value={formData.escala} onChange={e => setFormData({ ...formData, escala: e.target.value })}>
                                    {filterOptions.shifts.filter(s => s !== 'TODOS').map(s => <option key={s} value={s} className="bg-gray-950">{s}</option>)}
                                </select>
                            )}
                            {field('Líder',
                                <select className={inputCls} style={inputStyle} value={formData.lider} onChange={e => setFormData({ ...formData, lider: e.target.value })}>
                                    {filterOptions.leaders.filter(l => l !== 'TODOS').map(l => <option key={l} value={l} className="bg-gray-950">{l}</option>)}
                                </select>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-3 mt-8">
                        <button onClick={onClose} className="flex-1 py-4 glass rounded-2xl text-xs font-black uppercase text-white/40 hover:text-white/60 transition-colors">Cancelar</button>
                        <button
                            onClick={() => onAdd(formData)}
                            className="flex-[2] py-4 rounded-2xl text-white text-xs font-black uppercase tracking-wider transition-all active:scale-95"
                            style={{ background: 'linear-gradient(135deg, #00b2b2, #007a7a)', boxShadow: '0 10px 30px rgba(0,178,178,0.4)' }}
                        >
                            Salvar Funcionário
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ── App ────────────────────────────────────────────────────────────────────────
function App() {
    const [search, setSearch] = useState('');
    const [selectedArea, setSelectedArea] = useState('TODOS');
    const [selectedShift, setSelectedShift] = useState('TODOS');
    const [selectedLeader, setSelectedLeader] = useState('TODOS');
    const [selectedTenure, setSelectedTenure] = useState('TODOS');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        try {
            const res = await fetch('/api/process-excel');
            const result = await res.json();
            if (result.success) { alert('Sincronizado!'); window.location.reload(); }
        } catch { alert('Erro de conexão.'); }
        finally { setIsRefreshing(false); }
    };

    const handleAdd = async (newEmp) => {
        setIsRefreshing(true);
        try {
            const res = await fetch('/api/add-employee', { method: 'POST', body: JSON.stringify(newEmp) });
            const result = await res.json();
            if (result.success) { alert('Salvo no Excel!'); window.location.reload(); }
        } catch { alert('Erro ao salvar.'); }
        finally { setIsRefreshing(false); setIsAddModalOpen(false); }
    };

    const handleRemove = async (emp) => {
        if (!confirm(`REMOVER ${emp.nome}?`)) return;
        setIsRefreshing(true);
        try {
            const res = await fetch('/api/remove-employee', { method: 'POST', body: JSON.stringify({ nome: emp.nome }) });
            const result = await res.json();
            if (result.success) { alert('Removido!'); window.location.reload(); }
        } catch { alert('Erro ao remover.'); }
        finally { setIsRefreshing(false); setSelectedEmployee(null); }
    };

    const filterOptions = useMemo(() => {
        const areas = new Set(), shifts = new Set(), leaders = new Set();
        employeesData.forEach(e => {
            if (e.area) areas.add(e.area);
            if (e.escala) shifts.add(e.escala);
            if (e.lider) leaders.add(e.lider);
        });
        return {
            areas: ['TODOS', ...Array.from(areas).sort()],
            shifts: ['TODOS', ...Array.from(shifts).sort()],
            leaders: ['TODOS', ...Array.from(leaders).sort()],
            tenures: ['TODOS', 'ATÉ 3 MESES', '3 MESES A 1 ANO', '1 A 3 ANOS', '3 A 5 ANOS', 'ACIMA DE 5 ANOS'],
        };
    }, []);

    const getTenureCategory = (d) => {
        if (!d) return 'Desconhecido';
        try {
            const months = differenceInMonths(new Date(), parse(d, 'dd/MM/yyyy', new Date()));
            if (months < 3) return 'ATÉ 3 MESES';
            if (months < 12) return '3 MESES A 1 ANO';
            if (months < 36) return '1 A 3 ANOS';
            if (months < 60) return '3 A 5 ANOS';
            return 'ACIMA DE 5 ANOS';
        } catch { return 'Erro'; }
    };

    const filteredEmployees = useMemo(() =>
        employeesData.filter(e =>
            (e.nome.toLowerCase().includes(search.toLowerCase()) || e.cargo.toLowerCase().includes(search.toLowerCase())) &&
            (selectedArea === 'TODOS' || e.area === selectedArea) &&
            (selectedShift === 'TODOS' || e.escala === selectedShift) &&
            (selectedLeader === 'TODOS' || e.lider === selectedLeader) &&
            (selectedTenure === 'TODOS' || getTenureCategory(e.admissao) === selectedTenure)
        ), [search, selectedArea, selectedShift, selectedLeader, selectedTenure]
    );

    const selectStyle = {
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(10px)',
        color: '#00b2b2',
    };

    return (
        <div className="min-h-screen pb-20 bg-grid" style={{ background: '#060b14' }}>

            {/* Ambient glow */}
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full pointer-events-none -z-0"
                style={{ background: 'radial-gradient(ellipse, rgba(0,178,178,0.08) 0%, transparent 70%)', top: '-100px' }} />

            {/* ── HEADER ─────────────────────────────────────────────────── */}
            <header className="sticky top-0 z-40 px-4 py-8 transition-all"
                style={{ background: 'rgba(6,11,20,0.85)', backdropFilter: 'blur(30px)', borderBottom: '1px solid rgba(0,178,178,0.08)' }}>
                <div className="max-w-7xl mx-auto space-y-6">

                    {/* Top row */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center glow-teal-sm"
                                style={{ background: 'rgba(0,178,178,0.15)', border: '1px solid rgba(0,178,178,0.3)' }}>
                                <img src="/logo.svg" alt="Hidrofiltros" className="w-8 h-8 object-contain" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black uppercase tracking-[-0.06em] leading-none shimmer-text">HIDROFILTROS</h1>
                                <div className="flex items-center gap-2 mt-1">
                                    <div className="h-px w-4 rounded-full" style={{ background: '#00b2b2' }} />
                                    <p className="text-[9px] font-black uppercase tracking-[0.4em] opacity-50" style={{ color: '#00b2b2' }}>I.D. PRODUÇÃO</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button onClick={handleRefresh} disabled={isRefreshing} title="Sincronizar Excel"
                                className="glass p-3.5 rounded-xl transition-all hover:border-teal-500/30 active:scale-90">
                                <RefreshCw className={`w-4 h-4 text-white/40 ${isRefreshing ? 'animate-spin' : ''}`} />
                            </button>
                            <button onClick={() => setIsAddModalOpen(true)}
                                className="flex items-center gap-2 px-5 py-3.5 rounded-2xl text-white text-xs font-black uppercase transition-all active:scale-95 hover:-translate-y-0.5"
                                style={{ background: 'linear-gradient(135deg, #00b2b2, #007a7a)', boxShadow: '0 10px 30px rgba(0,178,178,0.4)' }}>
                                <Plus className="w-4 h-4" />
                                <span className="hidden sm:inline">Novo</span>
                            </button>
                            <div className="glass px-4 py-3.5 rounded-2xl min-w-[52px] text-center">
                                <span className="font-black text-sm" style={{ color: '#00b2b2' }}>{filteredEmployees.length}</span>
                            </div>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 opacity-30" style={{ color: '#00b2b2' }} />
                        <input
                            type="text"
                            placeholder="Pesquisar por nome ou cargo..."
                            className="w-full rounded-2xl py-4 pl-14 pr-6 text-sm font-bold uppercase tracking-wider text-white transition-all"
                            style={{ ...selectStyle, background: 'rgba(255,255,255,0.04)' }}
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Filters */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                            { label: 'Setor', opts: filterOptions.areas, val: selectedArea, set: setSelectedArea },
                            { label: 'Turno', opts: filterOptions.shifts, val: selectedShift, set: setSelectedShift },
                            { label: 'Líder', opts: filterOptions.leaders, val: selectedLeader, set: setSelectedLeader },
                            { label: 'Aniversário', opts: filterOptions.tenures, val: selectedTenure, set: setSelectedTenure },
                        ].map(({ label, opts, val, set }) => (
                            <div key={label}>
                                <label className="text-[9px] font-black uppercase tracking-[0.4em] ml-3 mb-1.5 block opacity-40" style={{ color: '#00b2b2' }}>{label}</label>
                                <select
                                    className="w-full rounded-2xl px-4 py-3 text-[11px] font-black uppercase transition-all cursor-pointer"
                                    style={selectStyle}
                                    value={val}
                                    onChange={e => set(e.target.value)}
                                >
                                    {opts.map(o => <option key={o} value={o} className="bg-gray-950 text-white">{o}</option>)}
                                </select>
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            {/* ── GRID ───────────────────────────────────────────────────── */}
            <main className="max-w-7xl mx-auto px-4 pt-10 relative z-10">
                {filteredEmployees.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                        {filteredEmployees.map((emp, i) => (
                            <EmployeeCard key={emp.id} employee={emp} onClick={setSelectedEmployee} index={i} />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-40 opacity-20">
                        <Filter className="w-16 h-16" style={{ color: '#00b2b2' }} />
                        <p className="mt-6 font-black uppercase tracking-[0.8em] text-sm">Nenhum resultado</p>
                    </div>
                )}
            </main>

            {/* ── LEGEND ─────────────────────────────────────────────────── */}
            <div className="max-w-7xl mx-auto px-4 mt-16 mb-4">
                <div className="glass rounded-2xl px-6 py-4 flex flex-wrap gap-4">
                    {[
                        { label: 'Até 3 meses', color: '#EAB308' },
                        { label: '3m – 1 ano', color: '#22C55E' },
                        { label: '1 – 3 anos', color: '#3B82F6' },
                        { label: '3 – 5 anos', color: '#92400E' },
                        { label: '+5 anos', color: '#D4AF37' },
                    ].map(({ label, color }) => (
                        <div key={label} className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }} />
                            <span className="text-[10px] font-black uppercase text-white/40 tracking-wide">{label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── FOOTER ─────────────────────────────────────────────────── */}
            <footer className="mt-10 px-8 py-12 relative overflow-hidden" style={{ borderTop: '1px solid rgba(0,178,178,0.06)' }}>
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 opacity-20">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-px" style={{ background: '#00b2b2' }} />
                        <span className="text-[10px] font-black tracking-[0.4em] uppercase italic">HIDROFILTROS | I.D. PRODUÇÃO</span>
                    </div>
                    <span className="text-[10px] font-black tracking-widest uppercase">Qualidade em Filtragem © 2026</span>
                </div>
                <div className="absolute right-[-10%] bottom-[-50%] w-[40%] h-[200%] rounded-full pointer-events-none"
                    style={{ background: 'radial-gradient(ellipse, rgba(0,178,178,0.04) 0%, transparent 70%)' }} />
            </footer>

            {/* Modals */}
            <Modal employee={selectedEmployee} onClose={() => setSelectedEmployee(null)} onRemove={handleRemove} />
            {isAddModalOpen && <AddFormModal onClose={() => setIsAddModalOpen(false)} onAdd={handleAdd} filterOptions={filterOptions} />}
        </div>
    );
}

export default App;
