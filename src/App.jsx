import React, { useState, useMemo, useEffect } from 'react';
import { Search, MapPin, User, Clock, Briefcase, ChevronRight, X, Filter, RefreshCw, Plus, Trash2, Sun, Moon } from 'lucide-react';
import employeesData from './data.json';
import { differenceInYears, differenceInMonths, parse, format } from 'date-fns';

const EmployeeCard = ({ employee, onClick, darkMode }) => {
    const getTenureInfo = (admissionDate) => {
        if (!admissionDate) return { text: 'N/A', category: 'Desconhecido', color: 'gray' };
        try {
            const date = parse(admissionDate, 'dd/MM/yyyy', new Date());
            const totalMonths = differenceInMonths(new Date(), date);
            const years = Math.floor(totalMonths / 12);
            const months = totalMonths % 12;

            let category = '';
            let color = '';
            let text = years === 0 ? `${months} m` : `${years}a ${months}m`;

            if (totalMonths < 3) {
                category = 'ATÉ 3 MESES';
                color = '#EAB308'; // Yellow-500
            } else if (totalMonths < 12) {
                category = '3 MESES A 1 ANO';
                color = '#22C55E'; // Green-500
            } else if (totalMonths < 36) {
                category = '1 A 3 ANOS';
                color = '#3B82F6'; // Blue-500
            } else if (totalMonths < 60) {
                category = '3 A 5 ANOS';
                color = '#92400E'; // Brown-800
            } else {
                category = 'ACIMA DE 5 ANOS';
                color = '#D4AF37'; // Gold
            }

            return { text, category, color };
        } catch (e) {
            return { text: 'N/A', category: 'Erro', color: 'gray' };
        }
    };

    const tenure = getTenureInfo(employee.admissao);

    return (
        <div
            onClick={() => onClick(employee)}
            className={`${darkMode ? 'bg-white/5 border-white/5 shadow-2xl' : 'bg-white border-gray-100 shadow-md'} border rounded-xl overflow-hidden active:scale-95 transition-transform cursor-pointer group`}
        >
            <div className={`relative aspect-[4/5] ${darkMode ? 'bg-brand-dark/50' : 'bg-gray-50'} flex items-center justify-center overflow-hidden`}>
                <div className="absolute inset-2 rounded-lg overflow-hidden z-10 border-4" style={{ borderColor: tenure.color }}>
                    {employee.foto ? (
                        <img
                            src={employee.foto}
                            alt={employee.nome}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <User className={`w-12 h-12 ${darkMode ? 'text-brand/20' : 'text-gray-300'}`} />
                        </div>
                    )}
                </div>

                <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${darkMode ? 'from-brand-dark' : 'from-black/60'} to-transparent p-5 z-20`}>
                    <p className="text-white font-black text-sm truncate uppercase tracking-tighter">{employee.nome}</p>
                    <p className={`${darkMode ? 'text-brand' : 'text-blue-200'} text-[10px] font-black uppercase opacity-90`}>{employee.cargo}</p>
                </div>
                <div className={`absolute top-4 right-4 z-30 ${darkMode ? 'bg-brand-dark/80 border-white/10' : 'bg-white/90 border-gray-100'} backdrop-blur-md px-3 py-1.5 rounded-2xl border shadow-lg`} style={{ borderColor: tenure.color }}>
                    <p className={`text-[10px] ${darkMode ? 'text-brand' : 'text-gray-800'} font-black flex items-center gap-1`}>
                        <Clock className="w-3 h-3" style={{ color: tenure.color }} />
                        {tenure.text}
                    </p>
                </div>
                {/* Indicador visual circular (bolinha) sugerido pelo usuário */}
                <div className="absolute top-4 left-4 z-30 w-3 h-3 rounded-full shadow-lg border border-white/20" style={{ backgroundColor: tenure.color }} title={tenure.category}></div>
            </div>
            <div className={`p-4 ${darkMode ? 'bg-white/5' : 'bg-gray-50/50'} flex items-center justify-between`}>
                <div className="flex items-center gap-1.5 text-gray-400">
                    <MapPin className="w-3.5 h-3.5 text-brand" />
                    <span className="text-[10px] uppercase font-black tracking-tight truncate max-w-[120px]">{employee.area}</span>
                </div>
                <ChevronRight className={`w-4 h-4 ${darkMode ? 'text-brand/50' : 'text-gray-300'}`} />
            </div>
        </div>
    );
};

const Modal = ({ employee, onClose, onRemove, darkMode }) => {
    if (!employee) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/95 backdrop-blur-md animate-in fade-in duration-200">
            <div className={`${darkMode ? 'bg-brand-dark border-white/10 shadow-brand/20' : 'bg-white border-gray-100 shadow-2xl'} w-full max-w-lg rounded-t-[3.5rem] sm:rounded-[4rem] border-t sm:border overflow-hidden animate-in slide-in-from-bottom duration-300`}>
                <div className={`relative h-72 ${darkMode ? 'bg-white/5' : 'bg-gray-100'} flex items-center justify-center`}>
                    {employee.foto ? (
                        <img src={employee.foto} className="w-full h-full object-cover" />
                    ) : (
                        <User className={`w-28 h-28 ${darkMode ? 'text-brand/20' : 'text-gray-300'}`} />
                    )}
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 bg-black/50 p-3.5 rounded-full hover:bg-black/80 transition-colors shadow-lg"
                    >
                        <X className="w-6 h-6 text-white" />
                    </button>
                    <button
                        onClick={() => onRemove(employee)}
                        className="absolute top-6 left-6 bg-red-600/20 p-3.5 rounded-full hover:bg-red-600 transition-colors group shadow-lg"
                    >
                        <Trash2 className="w-6 h-6 text-red-500 group-hover:text-white" />
                    </button>
                </div>

                <div className="p-10">
                    <h2 className={`text-4xl font-black ${darkMode ? 'text-white' : 'text-brand-dark'} uppercase tracking-[ -0.05em] mb-2 leading-none whitespace-normal break-words`}>{employee.nome}</h2>
                    <div className="flex items-center gap-3 mb-10 overflow-x-auto no-scrollbar">
                        <span className="flex-shrink-0 px-5 py-2 bg-brand text-white text-[11px] font-black rounded-full uppercase shadow-xl shadow-brand/20">{employee.cargo}</span>
                        <span className={`flex-shrink-0 px-5 py-2 ${darkMode ? 'bg-white/10 text-brand' : 'bg-gray-100 text-brand-gray'} text-[11px] font-black rounded-full uppercase`}>{employee.area}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                        {[
                            { label: 'Líder Direto', value: employee.lider || 'NÃO INFORMADO', icon: User },
                            { label: 'Admissão', value: employee.admissao, icon: Clock },
                            { label: 'Escala / Turno', value: employee.escala, icon: Briefcase },
                            { label: 'Coordenação', value: employee.coordenacao, icon: MapPin }
                        ].map((item, i) => (
                            <div key={i} className={`${darkMode ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'} p-6 rounded-xl border`}>
                                <p className="text-[9px] text-brand uppercase font-black mb-1.5 tracking-widest opacity-80">{item.label}</p>
                                <p className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-900'} font-black flex items-center gap-2 leading-tight uppercase`}>
                                    <item.icon className="w-4 h-4 text-brand flex-shrink-0" />
                                    {item.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className={`p-10 border-t ${darkMode ? 'border-white/5' : 'border-gray-50'}`}>
                    <button
                        onClick={onClose}
                        className="w-full py-6 bg-brand text-white font-black rounded-xl active:scale-95 transition-all shadow-[0_20px_40px_-10px_rgba(0,180,181,0.4)] uppercase tracking-[0.2em] text-[11px]"
                    >
                        CONCLUIR VISUALIZAÇÃO
                    </button>
                </div>
            </div>
        </div>
    );
};

const AddFormModal = ({ onClose, onAdd, filterOptions, darkMode }) => {
    const [formData, setFormData] = useState({
        nome: '',
        cargo: '',
        admissao: format(new Date(), 'dd/MM/yyyy'),
        area: filterOptions.areas[1] || '',
        escala: filterOptions.shifts[1] || '',
        lider: filterOptions.leaders[1] || '',
        coordenacao: 'TATIANE SILVA'
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className={`${darkMode ? 'bg-gray-950 border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'} w-full max-w-lg rounded-3xl border overflow-hidden shadow-2xl p-6`}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black italic uppercase tracking-tighter">Novo Funcionário</h2>
                    <button onClick={onClose} className={`p-2 ${darkMode ? 'bg-gray-900' : 'bg-gray-100'} rounded-full`}><X className={`w-5 h-5 ${darkMode ? 'text-white' : 'text-gray-900'}`} /></button>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="text-[10px] font-black text-gray-500 uppercase mb-1 block">Nome Completo</label>
                        <input
                            type="text"
                            className={`${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'} w-full border rounded-xl px-4 py-3 text-sm font-bold uppercase focus:ring-1 focus:ring-brand outline-none`}
                            placeholder="Nome..."
                            value={formData.nome}
                            onChange={e => setFormData({ ...formData, nome: e.target.value.toUpperCase() })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase mb-1 block">Cargo</label>
                            <input
                                type="text"
                                className={`${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'} w-full border rounded-xl px-4 py-3 text-sm font-bold uppercase focus:ring-1 focus:ring-brand outline-none`}
                                placeholder="Cargo..."
                                value={formData.cargo}
                                onChange={e => setFormData({ ...formData, cargo: e.target.value.toUpperCase() })}
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase mb-1 block">Admissão</label>
                            <input
                                type="text"
                                className={`${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'} w-full border rounded-xl px-4 py-3 text-sm font-bold uppercase focus:ring-1 focus:ring-brand outline-none`}
                                placeholder="DD/MM/AAAA"
                                value={formData.admissao}
                                onChange={e => setFormData({ ...formData, admissao: e.target.value })}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-500 uppercase mb-1 block">Setor</label>
                        <select
                            className={`${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'} w-full border rounded-xl px-4 py-3 text-sm font-bold uppercase focus:ring-1 focus:ring-brand outline-none`}
                            value={formData.area}
                            onChange={e => setFormData({ ...formData, area: e.target.value })}
                        >
                            {filterOptions.areas.filter(a => a !== 'TODOS').map(a => <option key={a} value={a}>{a}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase mb-1 block">Turno</label>
                            <select
                                className={`${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'} w-full border rounded-xl px-4 py-3 text-[10px] font-bold uppercase focus:ring-1 focus:ring-brand outline-none`}
                                value={formData.escala}
                                onChange={e => setFormData({ ...formData, escala: e.target.value })}
                            >
                                {filterOptions.shifts.filter(s => s !== 'TODOS').map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase mb-1 block">Líder</label>
                            <select
                                className={`${darkMode ? 'bg-gray-900 border-gray-800 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'} w-full border rounded-xl px-4 py-3 text-sm font-bold uppercase focus:ring-1 focus:ring-brand outline-none`}
                                value={formData.lider}
                                onChange={e => setFormData({ ...formData, lider: e.target.value })}
                            >
                                {filterOptions.leaders.filter(l => l !== 'TODOS').map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex gap-3">
                    <button onClick={onClose} className={`flex-1 py-4 ${darkMode ? 'bg-gray-900 text-gray-400' : 'bg-gray-100 text-gray-500'} font-bold rounded-2xl uppercase text-xs`}>Cancelar</button>
                    <button
                        onClick={() => onAdd(formData)}
                        className="flex-2 py-4 bg-brand text-white font-bold rounded-2xl uppercase tracking-tighter"
                    >
                        Salvar no Excel
                    </button>
                </div>
            </div>
        </div>
    );
};

function App() {
    const [darkMode, setDarkMode] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedArea, setSelectedArea] = useState('TODOS');
    const [selectedShift, setSelectedShift] = useState('TODOS');
    const [selectedLeader, setSelectedLeader] = useState('TODOS');
    const [selectedTenure, setSelectedTenure] = useState('TODOS');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Persist theme
    useEffect(() => {
        const saved = localStorage.getItem('theme');
        if (saved) setDarkMode(saved === 'dark');
    }, []);

    useEffect(() => {
        localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    }, [darkMode]);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        try {
            const response = await fetch('/api/process-excel');
            const result = await response.json();
            if (result.success) {
                alert('Sincronizado!');
                window.location.reload();
            }
        } catch (error) {
            alert('Erro de conexão.');
        } finally {
            setIsRefreshing(false);
        }
    };

    const handleAdd = async (newEmp) => {
        setIsRefreshing(true);
        try {
            const response = await fetch('/api/add-employee', {
                method: 'POST',
                body: JSON.stringify(newEmp)
            });
            const result = await response.json();
            if (result.success) {
                alert('Salvo no Excel!');
                window.location.reload();
            }
        } catch (error) {
            alert('Erro ao salvar.');
        } finally {
            setIsRefreshing(false);
            setIsAddModalOpen(false);
        }
    };

    const handleRemove = async (emp) => {
        if (!confirm(`REMOVER ${emp.nome}?`)) return;
        setIsRefreshing(true);
        try {
            const response = await fetch('/api/remove-employee', {
                method: 'POST',
                body: JSON.stringify({ nome: emp.nome })
            });
            const result = await response.json();
            if (result.success) {
                alert('Removido do Excel!');
                window.location.reload();
            }
        } catch (error) {
            alert('Erro ao remover.');
        } finally {
            setIsRefreshing(false);
            setSelectedEmployee(null);
        }
    };

    const filterOptions = useMemo(() => {
        const areas = new Set();
        const shifts = new Set();
        const leaders = new Set();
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

    const getTenureCategory = (admissionDate) => {
        if (!admissionDate) return 'Desconhecido';
        try {
            const date = parse(admissionDate, 'dd/MM/yyyy', new Date());
            const totalMonths = differenceInMonths(new Date(), date);
            if (totalMonths < 3) return 'ATÉ 3 MESES';
            if (totalMonths < 12) return '3 MESES A 1 ANO';
            if (totalMonths < 36) return '1 A 3 ANOS';
            if (totalMonths < 60) return '3 A 5 ANOS';
            return 'ACIMA DE 5 ANOS';
        } catch (e) {
            return 'Erro';
        }
    };

    const filteredEmployees = useMemo(() => {
        return employeesData.filter(e => {
            const matchesSearch = e.nome.toLowerCase().includes(search.toLowerCase()) ||
                e.cargo.toLowerCase().includes(search.toLowerCase());
            const matchesArea = selectedArea === 'TODOS' || e.area === selectedArea;
            const matchesShift = selectedShift === 'TODOS' || e.escala === selectedShift;
            const matchesLeader = selectedLeader === 'TODOS' || e.lider === selectedLeader;
            const matchesTenure = selectedTenure === 'TODOS' || getTenureCategory(e.admissao) === selectedTenure;
            return matchesSearch && matchesArea && matchesShift && matchesLeader && matchesTenure;
        });
    }, [search, selectedArea, selectedShift, selectedLeader, selectedTenure]);

    return (
        <div className={`min-h-screen pb-20 transition-colors duration-700 ${darkMode ? 'bg-brand-dark text-white' : 'bg-[#F9FCFC] text-brand-dark'}`}>
            <header className={`sticky top-0 z-40 ${darkMode ? 'bg-brand-dark/90 border-white/5' : 'bg-white/90 border-gray-100 shadow-xl shadow-brand/5'} backdrop-blur-2xl border-b px-4 py-10 transition-colors`}>
                <div className="max-w-7xl mx-auto space-y-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            <div className={`w-14 h-14 rounded-xl flex items-center justify-center shadow-2xl transition-transform hover:rotate-3 ${darkMode ? 'bg-white shadow-brand/50' : 'bg-brand shadow-brand/30'}`}>
                                <img
                                    src="/logo.svg"
                                    alt="Hidrofiltros"
                                    className="w-10 h-10 object-contain"
                                />
                            </div>
                            <div className="flex flex-col">
                                <h1 className={`text-3xl font-black italic tracking-[-0.08em] leading-none ${darkMode ? 'text-white' : 'text-brand-dark'}`}>HIDROFILTROS</h1>
                                <div className="flex items-center gap-2 mt-2">
                                    <div className="h-[2px] w-4 bg-brand rounded-full"></div>
                                    <p className="text-[10px] text-brand font-black uppercase tracking-[0.4em] leading-none opacity-90">I.D. PRODUÇÃO</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setDarkMode(!darkMode)}
                                title="Alternar Tema"
                                className={`p-4 rounded-xl border transition-all active:scale-90 ${darkMode ? 'bg-white/5 border-white/10 text-brand hover:bg-white/10' : 'bg-gray-50 border-gray-200 text-brand-gray hover:text-brand'}`}
                            >
                                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                            </button>
                            <button
                                onClick={handleRefresh}
                                disabled={isRefreshing}
                                title="Sincronizar Excel"
                                className={`p-4 rounded-xl border transition-all active:scale-90 ${darkMode ? 'bg-white/5 border-white/10 text-gray-500 hover:text-brand' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-brand'}`}
                            >
                                <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
                            </button>
                            <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-3 px-6 py-4 rounded-[1.5rem] bg-brand text-white text-xs font-black uppercase shadow-[0_15px_30px_-5px_rgba(0,180,181,0.5)] active:scale-95 transition-all hover:-translate-y-1">
                                <Plus className="w-5 h-5" />
                                <span className="hidden sm:inline">NOVO</span>
                            </button>
                            <div className={`px-5 py-4 rounded-[1.5rem] border flex items-center justify-center shadow-inner min-w-[65px] ${darkMode ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'}`}>
                                <span className="text-brand text-base font-black tracking-tighter leading-none">{filteredEmployees.length}</span>
                            </div>
                        </div>
                    </div>

                    <div className="relative group">
                        <Search className={`absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 transition-colors ${darkMode ? 'text-brand opacity-40 group-focus-within:opacity-100' : 'text-brand-gray group-focus-within:text-brand'}`} />
                        <input
                            type="text"
                            placeholder="PESQUISAR POR NOME OU CARGO..."
                            className={`w-full border rounded-2xl py-6 pl-16 pr-8 transition-all font-black text-sm uppercase tracking-widest outline-none shadow-sm ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder:text-white/10 focus:bg-white/10 focus:border-brand/50' : 'bg-white border-gray-100 text-brand-dark placeholder:text-gray-200 focus:border-brand/40 focus:shadow-xl focus:shadow-brand/5'}`}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                        {['Setor', 'Turno', 'Líder', 'Aniversário de Casa'].map((label, idx) => (
                            <div key={label} className="flex flex-col gap-2">
                                <label className="text-[9px] font-black text-brand uppercase tracking-[0.5em] ml-4 opacity-70">{label}</label>
                                <select
                                    className={`border rounded-[1.5rem] px-5 py-4 text-[11px] font-black uppercase outline-none truncate transition-all cursor-pointer ${darkMode ? 'bg-white/5 border-white/10 text-brand hover:border-brand/40 focus:ring-2 focus:ring-brand/30' : 'bg-white border-gray-200 text-brand-gray hover:border-brand/40 focus:ring-4 focus:ring-brand/10'}`}
                                    value={idx === 0 ? selectedArea : idx === 1 ? selectedShift : idx === 2 ? selectedLeader : selectedTenure}
                                    onChange={(e) => {
                                        if (idx === 0) setSelectedArea(e.target.value);
                                        if (idx === 1) setSelectedShift(e.target.value);
                                        if (idx === 2) setSelectedLeader(e.target.value);
                                        if (idx === 3) setSelectedTenure(e.target.value);
                                    }}
                                >
                                    {filterOptions[idx === 0 ? 'areas' : idx === 1 ? 'shifts' : idx === 2 ? 'leaders' : 'tenures'].map(opt => <option key={opt} value={opt} className="bg-[#111]">{opt}</option>)}
                                </select>
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 pt-16">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                    {filteredEmployees.map(emp => (
                        <EmployeeCard key={emp.id} employee={emp} onClick={setSelectedEmployee} darkMode={darkMode} />
                    ))}
                </div>
                {filteredEmployees.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-40 opacity-10">
                        <div className="relative">
                            <Filter className="w-24 h-24 text-brand" />
                            <div className="absolute inset-0 bg-brand/20 blur-3xl rounded-full"></div>
                        </div>
                        <p className="mt-8 font-black uppercase tracking-[1em] text-sm">Vazio</p>
                    </div>
                )}
            </main>

            <Modal employee={selectedEmployee} onClose={() => setSelectedEmployee(null)} onRemove={handleRemove} darkMode={darkMode} />
            {isAddModalOpen && <AddFormModal onClose={() => setIsAddModalOpen(false)} onAdd={handleAdd} filterOptions={filterOptions} darkMode={darkMode} />}

            <footer className="mt-40 px-8 py-20 border-t border-brand/10 overflow-hidden relative">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10 opacity-20">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-[2px] bg-brand"></div>
                        <span className="text-[11px] font-black tracking-[0.5em] uppercase italic">HIDROFILTROS | I.D. PRODUÇÃO</span>
                    </div>
                    <span className="text-[10px] font-black tracking-widest uppercase">QUALIDADE EM FILTRAGEM © 2026</span>
                </div>
                <div className="absolute right-[-10%] bottom-[-20%] w-[50%] h-[100%] bg-brand/5 blur-[120px] rounded-full"></div>
            </footer>
        </div>
    );
}

export default App;
