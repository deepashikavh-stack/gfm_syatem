import React, { useState, useEffect } from 'react';
import {
    Plus, Calendar, DollarSign, User, Activity,
    LayoutDashboard, Package, FileText, Database,
    BarChart3, Settings, LogOut, ChevronLeft, ChevronRight, Briefcase
} from 'lucide-react';
import { projectService, Project } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import { ImageWithFallback } from './figma/ImageWithFallback';
import backgroundImage from 'figma:asset/073d7677ade4de78ad63cd3bbefda4bb21795387.png';

interface ProjectsViewProps {
    onNavigate: (view: any) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({ onNavigate }) => {
    const { user, logout } = useAuth();
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        startDate: new Date().toISOString().split('T')[0],
        budget: '',
        status: 'Planning'
    });

    const loadProjects = async () => {
        try {
            const data = await projectService.fetchProjects();
            setProjects(data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadProjects();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await projectService.createProject({
                name: formData.name,
                description: formData.description,
                startDate: formData.startDate,
                status: formData.status as any,
                budget: formData.budget ? parseFloat(formData.budget) : undefined,
                managerId: user?.employeeId
            });
            setShowCreateModal(false);
            setFormData({ name: '', description: '', startDate: '', budget: '', status: 'Planning' });
            loadProjects();
        } catch (err) {
            alert('Failed to create project');
        }
    };

    return (
        <div className="flex h-screen overflow-hidden relative bg-gray-50">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <ImageWithFallback
                    src={backgroundImage}
                    alt="School Building"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-white/85"></div>
            </div>

            {/* Sidebar */}
            <div
                className={`bg-[#5BA5A8] border-r border-gray-200 transition-all duration-300 flex flex-col relative z-10 h-full ${sidebarCollapsed ? 'w-[60px]' : 'w-[200px]'
                    }`}
            >
                {/* Logo Area */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-white/20">
                    {!sidebarCollapsed && (
                        <h2 className="text-white font-semibold">FM Dashboard</h2>
                    )}
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        {sidebarCollapsed ? (
                            <ChevronRight className="w-5 h-5 text-white" />
                        ) : (
                            <ChevronLeft className="w-5 h-5 text-white" />
                        )}
                    </button>
                </div>

                {/* Navigation Items */}
                <nav className="flex-1 py-4">
                    <button
                        onClick={() => onNavigate('dashboard')}
                        className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors"
                    >
                        <LayoutDashboard className="w-5 h-5 flex-shrink-0" />
                        {!sidebarCollapsed && <span>Dashboard</span>}
                    </button>
                    <button
                        onClick={() => onNavigate('assets')}
                        className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors"
                    >
                        <Package className="w-5 h-5 flex-shrink-0" />
                        {!sidebarCollapsed && <span>GFM Assets</span>}
                    </button>
                    {/* Projects - Active */}
                    <button
                        className="w-full px-4 py-3 flex items-center gap-3 bg-white/20 border-l-4 border-white text-white"
                    >
                        <Briefcase className="w-5 h-5 flex-shrink-0" />
                        {!sidebarCollapsed && <span>Projects</span>}
                    </button>

                    <button className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors">
                        <FileText className="w-5 h-5 flex-shrink-0" />
                        {!sidebarCollapsed && <span>BSM</span>}
                    </button>
                    <button className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors">
                        <Database className="w-5 h-5 flex-shrink-0" />
                        {!sidebarCollapsed && <span>SAP</span>}
                    </button>
                    <button
                        onClick={() => onNavigate('reports')}
                        className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors"
                    >
                        <BarChart3 className="w-5 h-5 flex-shrink-0" />
                        {!sidebarCollapsed && <span>Reports</span>}
                    </button>
                    <button
                        onClick={() => onNavigate('settings')}
                        className="w-full px-4 py-3 flex items-center gap-3 text-white/80 hover:bg-white/10 transition-colors"
                    >
                        <Settings className="w-5 h-5 flex-shrink-0" />
                        {!sidebarCollapsed && <span>Settings</span>}
                    </button>
                </nav>

                {/* Logout */}
                <button
                    onClick={logout}
                    className="w-full px-4 py-3 flex items-center gap-3 text-white hover:bg-white/10 transition-colors border-t border-white/20"
                >
                    <LogOut className="w-5 h-5 flex-shrink-0" />
                    {!sidebarCollapsed && <span>Logout</span>}
                </button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-hidden flex flex-col relative z-10 h-full">
                {/* Header */}
                <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
                    <h1 className="text-[#1F3A93] text-2xl">Projects</h1>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="flex items-center gap-2 bg-[#5BA5A8] text-white px-4 py-2 rounded-lg hover:bg-[#4a8a8c] transition-colors shadow-lg"
                    >
                        <Plus size={20} />
                        New Project
                    </button>
                </div>

                <div className="p-8 h-full overflow-y-auto pb-20">
                    {/* Project Grid */}
                    {isLoading ? (
                        <div className="flex justify-center py-20">Loading projects...</div>
                    ) : projects.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                            <Activity size={48} className="mx-auto text-gray-300 mb-4" />
                            <h3 className="text-lg font-medium text-gray-600">No Projects Yet</h3>
                            <p className="text-gray-400 mb-6">Create your first project to get started.</p>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="text-[#5BA5A8] font-semibold hover:underline"
                            >
                                Create Project
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {projects.map(project => (
                                <div key={project.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-gray-800 text-lg">{project.name}</h3>
                                            <span className={`inline-block px-2 py-1 rounded text-xs font-medium mt-1
                                                ${project.status === 'Planning' ? 'bg-blue-100 text-blue-700' :
                                                    project.status === 'In Progress' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}
                                            `}>
                                                {project.status}
                                            </span>
                                        </div>
                                        <div className="p-2 bg-gray-50 rounded-lg">
                                            <Activity size={20} className="text-gray-400" />
                                        </div>
                                    </div>

                                    <p className="text-gray-600 text-sm mb-6 line-clamp-2">{project.description}</p>

                                    <div className="space-y-3 text-sm text-gray-500">
                                        <div className="flex items-center gap-2">
                                            <Calendar size={16} />
                                            <span>Started: {project.startDate}</span>
                                        </div>
                                        {project.budget && (
                                            <div className="flex items-center gap-2">
                                                <DollarSign size={16} />
                                                <span>Budget: ${project.budget.toLocaleString()}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2">
                                            <User size={16} />
                                            <span>Manager: {project.managerId || 'Unassigned'}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Create Modal - Same as before */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-800">Create New Project</h2>
                        </div>

                        <form onSubmit={handleCreate} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#5BA5A8] outline-none transition-all"
                                    placeholder="e.g. Science Lab Renovation"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    required
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#5BA5A8] outline-none transition-all"
                                    placeholder="Describe the scope and goals..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#5BA5A8] outline-none transition-all"
                                        value={formData.startDate}
                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Budget ($)</label>
                                    <input
                                        type="number"
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#5BA5A8] outline-none transition-all"
                                        placeholder="0.00"
                                        value={formData.budget}
                                        onChange={e => setFormData({ ...formData, budget: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#5BA5A8] outline-none transition-all"
                                    value={formData.status}
                                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                                >
                                    <option value="Planning">Planning</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="On Hold">On Hold</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-[#5BA5A8] text-white rounded-lg hover:bg-[#4a8a8c] font-medium transition-colors shadow-md"
                                >
                                    Create Project
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
